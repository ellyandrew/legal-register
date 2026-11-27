import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { CaseActivityStatus, CaseStatus, CaseStage } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function GET(request: NextRequest) {

  const session = await getServerSession(authOptions)

  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.VIEW_REPORTS)) {
    return NextResponse.json({ error: "Action declined" }, { status: 403 })
  }

  const user = await prisma.user_tbl.findUnique({
    where: { user_id: BigInt(session.user.id) },
    select: { isActive: true, region_id: true, station_id: true },
  })
  if (!user?.isActive) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const roles = session.user.roles ?? []
  const unrestricted = roles.some(role =>
    ["LEGAL_CLERK", "HOD_LEGAL", "SUPER_ADMIN"].includes(role),
  )
  const assignedOfficer = roles.includes("LEGAL_OFFICER") && !unrestricted
  const regional = roles.includes("REGIONAL_LEGAL_OFFICER") && !unrestricted

  const where: Record<string, any> = {}

  if (!unrestricted) {
    if (assignedOfficer) where.assigned_to_id = BigInt(session.user.id)
    else if (regional && user.region_id) where.region_id = user.region_id
    else if (user.station_id) where.station_id = user.station_id
    else return NextResponse.json({ error: "User location not assigned" }, { status: 403 })
  }

  const days = Math.min(3650, Math.max(1, Number(request.nextUrl.searchParams.get("days")) || 30))
  const now = new Date()
  const from = new Date()
  from.setDate(from.getDate() - days)
  where.date_filed = { gte: from }

  try {
    const cases = await prisma.cases_tbl.findMany({
      where,
      orderBy: { date_filed: "desc" },
      select: {
        case_number: true, reference_number: true, case_stage: true, status: true,
        date_filed: true, cause_of_action: true,
        region: { select: { region_name: true } }, station: { select: { station_name: true } },
        cluster: { select: { name: true } }, courts: { select: { court_name: true, court_type: true } },
        assignedTo: { select: { full_name: true } },
        financial: { select: { amount_claimed: true, amount_awarded: true, costs: true, saving: true } },
        activities: {
          where: {
            activity_status: CaseActivityStatus.UPCOMING,
            scheduled_at: { gte: now },
          },
          orderBy: { scheduled_at: "asc" },
          select: { activity_title: true, scheduled_at: true },
        },
      },
    })

    const recentCases = cases.length
    
    const active = cases.filter(item => item.case_stage !== CaseStage.CLOSED && item.status !== CaseStatus.CLOSED)
    const byStatus = Object.values(CaseStatus).map(status => ({ status, count: cases.filter(item => item.status === status).length }))
    const byStage = Object.values(CaseStage).map(stage => ({ stage, count: cases.filter(item => item.case_stage === stage).length }))
    const claimed = cases.reduce((sum, item) => sum + Number(item.financial?.amount_claimed ?? 0), 0)
    const awarded = cases.reduce((sum, item) => sum + Number(item.financial?.amount_awarded ?? 0), 0)
    const successfulOutcomes = new Set<CaseStatus>([CaseStatus.JUDGMENT_WON, CaseStatus.SETTLED])
    const concludedOutcomes = new Set<CaseStatus>([CaseStatus.JUDGMENT_WON, CaseStatus.JUDGMENT_LOST, CaseStatus.SETTLED, CaseStatus.CLOSED])
    const wonOrSettled = cases.filter(item => successfulOutcomes.has(item.status)).length
    const concluded = cases.filter(item => concludedOutcomes.has(item.status)).length

    return NextResponse.json(safeJson({
      metrics: {
        totalCases: cases.length, recentCases, activeCases: active.length,
        closedCases: cases.length - active.length,
        upcomingActivities: cases.reduce((sum, item) => sum + item.activities.length, 0),
        awaitingJudgment: cases.filter(item => item.status === CaseStatus.ACTIVE_AWAITING_JUDGMENT).length,
        claimed, awarded, successRate: concluded ? Math.round((wonOrSettled / concluded) * 100) : 0,
      },
      byStatus, byStage,
      cases: cases.map(item => ({
        caseNumber: item.case_number, referenceNumber: item.reference_number, stage: item.case_stage,
        status: item.status, filed: item.date_filed, region: item.region.region_name,
        station: item.station.station_name, cluster: item.cluster.name,
        court: item.courts?.court_name ?? "—", courtType: item.courts?.court_type ?? "—",
        assignedTo: item.assignedTo?.full_name ?? "Unassigned", cause: item.cause_of_action ?? "—",
        amountClaimed: item.financial?.amount_claimed ?? 0, amountAwarded: item.financial?.amount_awarded ?? 0,
        nextActivity: item.activities[0]?.activity_title ?? null,
        nextActivityDate: item.activities[0]?.scheduled_at ?? null,
      })),
    }))
  } catch (error) {
    console.error("REPORT OVERVIEW ERROR", error)
    return NextResponse.json({ error: "Failed to load reports" }, { status: 500 })
  }
}
