import { CaseActivityStatus, CaseStage, CaseStatus, Prisma } from "@prisma/client"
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
      where: { user_id: userId, isActive: true },
      select: {
        user_roles: {
          select: { role: { select: { name: true } } },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const roles = user.user_roles.map(({ role }) => role.name)
    const isSuperAdmin = roles.includes("SUPER_ADMIN")
    const isLegalOfficer = roles.includes("LEGAL_OFFICER") && !isSuperAdmin
    const now = new Date()
    const activityWhere: Prisma.case_activity_tblWhereInput = {
      activity_status: CaseActivityStatus.UPCOMING,
      scheduled_at: { gte: now },
      ...(isLegalOfficer
        ? { case_register: { is: { assigned_to_id: userId } } }
        : {}),
    }

    const [activeCases, upcomingActivities, financials, activeHearing, awaitingJudgment,
      appeals, closedCases, activities, logs] = await Promise.all([
      prisma.cases_tbl.count({
        where: { case_stage: { not: CaseStage.CLOSED } },
      }),
      prisma.case_activity_tbl.count({ where: activityWhere }),
      prisma.caseFinancial.aggregate({
        _sum: { amount_claimed: true, saving: true },
      }),
      prisma.cases_tbl.count({ where: { status: CaseStatus.ACTIVE_HEARING } }),
      prisma.cases_tbl.count({
        where: { status: CaseStatus.ACTIVE_AWAITING_JUDGMENT },
      }),
      prisma.cases_tbl.count({ where: { status: CaseStatus.APPEAL_FILED } }),
      prisma.cases_tbl.count({ where: { case_stage: CaseStage.CLOSED } }),
      prisma.case_activity_tbl.findMany({
        where: activityWhere,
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
      prisma.event_log_tbl.findMany({
        where: isSuperAdmin ? {} : { user_id: userId },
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

    return NextResponse.json(
      safeJson({
        stats: {
          activeCases,
          upcomingActivities,
          exposure: Number(financials._sum.amount_claimed ?? 0),
          savings: Number(financials._sum.saving ?? 0),
          activeHearing,
          awaitingJudgment,
          appeals,
          closedCases,
        },
        upcomingActivities: activities.map((activity) => ({
          id: activity.activity_id,
          title: activity.activity_title,
          type: activity.activity_type,
          caseNumber: activity.case_register.case_number,
          station: activity.case_register.station.station_name,
          location: activity.location,
          scheduledAt: activity.scheduled_at,
        })),
        logs: logs.map((log) => ({
          id: log.log_id,
          action: log.action,
          entity: log.entity,
          description: log.description,
          createdAt: log.createdAt,
          userName: log.user.full_name,
        })),
      }),
    )
  } catch (error) {
    console.error("DASHBOARD OVERVIEW ERROR:", error)

    return NextResponse.json(
      { error: "Failed to fetch dashboard overview" },
      { status: 500 },
    )
  }
}
