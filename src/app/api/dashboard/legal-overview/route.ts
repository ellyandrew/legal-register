import { CaseActivityStatus, CaseStage, CaseStatus, DocStatus, Prisma } from "@prisma/client"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"

import { authOptions } from "@/lib/auth"
import { safeJson } from "@/lib/json"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = BigInt(session.user.id)
    const user = await prisma.user_tbl.findFirst({
      where: {
        user_id: userId,
        isActive: true,
      },
      select: {
        region_id: true,
        station_id: true,
        user_roles: {
          select: {
            role: {
              select: { name: true },
            },
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const roles = user.user_roles.map(({ role }) => role.name)
    const hasRole = (...names: string[]) => names.some((name) => roles.includes(name))
    const unrestricted = hasRole(
      "SUPER_ADMIN",
      "HOD_LEGAL",
      "CASE_WORKFLOW_OFFICER",
      "CASE_RECORDS_OFFICER",
      "LEGAL_CLERK",
    )
    const legalOfficerOnly = !unrestricted && hasRole("LEGAL_OFFICER")
    const regionalOfficer = !unrestricted && !legalOfficerOnly && hasRole("REGIONAL_LEGAL_OFFICER")

    const caseWhere: Prisma.cases_tblWhereInput = {}

    if (legalOfficerOnly) {
      caseWhere.assigned_to_id = userId
    } else if (regionalOfficer) {
      if (!user.region_id) {
        return NextResponse.json(
          { error: "User region not assigned" },
          { status: 403 },
        )
      }
      caseWhere.region_id = user.region_id
    } else if (!unrestricted) {
      if (!user.station_id) {
        return NextResponse.json(
          { error: "User station not assigned" },
          { status: 403 },
        )
      }
      caseWhere.station_id = user.station_id
    }

    const now = new Date()
    const dashboardActivityWhere: Prisma.case_activity_tblWhereInput = {
      activity_status: CaseActivityStatus.UPCOMING,
      scheduled_at: { gte: now },
      ...(legalOfficerOnly
        ? { case_register: { is: { assigned_to_id: userId } } }
        : {}),
    }

    const [totalCases, activeCases, closedCases, appeals, upcomingActivities,
      upcomingActivityRows, exposureAgg, savingsAgg, recentActivityRows] =
      await Promise.all([
        prisma.cases_tbl.count({ where: caseWhere }),
        prisma.cases_tbl.count({
          where: { ...caseWhere, status: { not: CaseStatus.CLOSED } },
        }),
        prisma.cases_tbl.count({
          where: { ...caseWhere, status: CaseStatus.CLOSED },
        }),
        prisma.cases_tbl.count({
          where: { ...caseWhere, status: CaseStatus.APPEAL_FILED },
        }),
        prisma.case_activity_tbl.count({ where: dashboardActivityWhere }),
        prisma.case_activity_tbl.findMany({
          where: dashboardActivityWhere,
          orderBy: { scheduled_at: "asc" },
          take: 5,
          select: {
            activity_id: true,
            activity_title: true,
            activity_type: true,
            scheduled_at: true,
            location: true,
            case_register: {
              select: {
                case_number: true,
                station: { select: { station_name: true } },
              },
            },
          },
        }),
        prisma.caseFinancial.aggregate({
          where: { case: { is: caseWhere } },
          _sum: { amount_claimed: true },
        }),
        prisma.caseFinancial.aggregate({
          where: { case: { is: caseWhere } },
          _sum: { saving: true },
        }),
        prisma.event_log_tbl.findMany({
          where: { user_id: userId },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            log_id: true,
            action: true,
            entity: true,
            description: true,
            createdAt: true,
            user: { select: { full_name: true } },
          },
        }),
      ])

    let hod = null
    let regional = null
    let officer = null
    let clerk = null

    if (hasRole("HOD_LEGAL", "CASE_WORKFLOW_OFFICER", "CASE_RECORDS_OFFICER")) {
      const [regions, approvalQueue, auditFlags, regionTotals, closedByRegion] =
        await Promise.all([
          prisma.region_tbl.count(),
          prisma.cases_tbl.count({ where: { case_stage: CaseStage.PENDING } }),
          prisma.cases_tbl.count({
            where: { status: CaseStatus.ACTIVE_AWAITING_JUDGMENT },
          }),
          prisma.cases_tbl.groupBy({
            by: ["region_id"],
            _count: { _all: true },
          }),
          prisma.cases_tbl.groupBy({
            by: ["region_id"],
            where: { status: CaseStatus.CLOSED },
            _count: { _all: true },
          }),
        ])

      const regionIds = regionTotals.map(({ region_id }) => region_id)
      const regionNames = await prisma.region_tbl.findMany({
        where: { region_id: { in: regionIds } },
        select: { region_id: true, region_name: true },
      })
      const nameById = new Map(
        regionNames.map(({ region_id, region_name }) => [region_id, region_name]),
      )
      const closedCountByRegion = new Map(
        closedByRegion.map(({ region_id, _count }) => [region_id, _count._all]),
      )
      const regionPerformance = regionTotals
        .map(({ region_id, _count }) => ({
          name: nameById.get(region_id) ?? `Region ${region_id}`,
          rate: _count._all
            ? (closedCountByRegion.get(region_id) ?? 0) / _count._all
            : 0,
        }))
        .sort((a, b) => b.rate - a.rate)

      hod = {
        regions,
        approvalQueue,
        auditFlags,
        topRegion: regionPerformance[0]?.name ?? "—",
        worstRegion: regionPerformance.at(-1)?.name ?? "—",
      }
    }

    if (regionalOfficer && user.region_id) {
      const [stations, officers, overdueCases] = await Promise.all([
        prisma.station_tbl.count({ where: { region_id: user.region_id } }),
        prisma.user_tbl.count({ where: { region_id: user.region_id, isActive: true } }),
        prisma.cases_tbl.count({
          where: {
            ...caseWhere,
            status: { not: CaseStatus.CLOSED },
            activities: {
              some: {
                activity_status: CaseActivityStatus.UPCOMING,
                scheduled_at: { lt: now },
              },
            },
          },
        }),
      ])

      regional = { stations, regionCases: activeCases, officers, overdueCases }
    }

    if (legalOfficerOnly) {
      const [myCases, pendingUpdates] = await Promise.all([
        prisma.cases_tbl.count({ where: caseWhere }),
        prisma.cases_tbl.count({
          where: { ...caseWhere, case_stage: CaseStage.EDIT },
        }),
      ])

      officer = { myCases, upcomingActivities, pendingUpdates }
    }

    if (hasRole("LEGAL_CLERK")) {
      const clerkCaseWhere: Prisma.cases_tblWhereInput = unrestricted
        ? {}
        : caseWhere
      const [pendingEntries, documentQueue, corrections] = await Promise.all([
        prisma.cases_tbl.count({
          where: { ...clerkCaseWhere, case_stage: CaseStage.PENDING },
        }),
        prisma.attachment.count({
          where: {
            case: { is: clerkCaseWhere },
            status: DocStatus.UNDER_REVIEW,
          },
        }),
        prisma.cases_tbl.count({
          where: { ...clerkCaseWhere, case_stage: CaseStage.EDIT },
        }),
      ])

      clerk = { pendingEntries, documentQueue, corrections }
    }

    return NextResponse.json(
      safeJson({
        global: {
          totalCases,
          activeCases,
          closedCases,
          appeals,
          exposure: Number(exposureAgg._sum.amount_claimed ?? 0),
          savings: Number(savingsAgg._sum.saving ?? 0),
          upcomingActivities,
        },
        upcomingActivities: upcomingActivityRows.map((activity) => ({
          id: activity.activity_id,
          title: activity.activity_title,
          type: activity.activity_type,
          caseNumber: activity.case_register.case_number,
          station: activity.case_register.station.station_name,
          location: activity.location,
          scheduledAt: activity.scheduled_at,
        })),
        logs: recentActivityRows.map((log) => ({
          id: log.log_id,
          action: log.action,
          entity: log.entity,
          description: log.description,
          createdAt: log.createdAt,
          userName: log.user.full_name,
        })),
        hod,
        regional,
        officer,
        clerk,
      }),
    )
  } catch (error) {
    console.error("LEGAL OVERVIEW DASHBOARD ERROR", error)
    return NextResponse.json(
      { error: "Failed to fetch dashboard" },
      { status: 500 },
    )
  }
}
