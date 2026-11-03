import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

type Context = { params: Promise<{ id: string }> }

async function authorize() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.ASSIGN_CASE)) {
    return { response: NextResponse.json({ error: "Action declined" }, { status: 403 }) }
  }
  return { session }
}

export async function GET(_request: NextRequest, context: Context) {
  const auth = await authorize()
  if ("response" in auth) return auth.response
  const { id } = await context.params
  const caseRecord = await prisma.cases_tbl.findUnique({ where: { public_id: id }, select: { case_id: true, region_id: true } })
  if (!caseRecord) return NextResponse.json({ error: "Case not found" }, { status: 404 })

  const officers = await prisma.user_tbl.findMany({
    where: {
      isActive: true,
      region_id: caseRecord.region_id,
      user_roles: { some: { role: { name: "LEGAL_OFFICER" } } },
    },
    select: { user_id: true, full_name: true, email: true, station: { select: { station_name: true } } },
    orderBy: { full_name: "asc" },
  })
  return NextResponse.json(safeJson({ officers }))
}

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await authorize()
  if ("response" in auth) return auth.response
  const { id } = await context.params

  try {
    const body = await request.json()
    const assignedToId = String(body?.assignedToId ?? "")
    if (!/^\d+$/.test(assignedToId)) return NextResponse.json({ error: "Select a legal officer." }, { status: 400 })

    const caseRecord = await prisma.cases_tbl.findUnique({
      where: { public_id: id },
      select: { case_id: true, public_id: true, reference_number: true, case_number: true, region_id: true, assigned_to_id: true },
    })
    if (!caseRecord) return NextResponse.json({ error: "Case not found" }, { status: 404 })

    const officer = await prisma.user_tbl.findFirst({
      where: {
        user_id: BigInt(assignedToId), isActive: true, region_id: caseRecord.region_id,
        user_roles: { some: { role: { name: "LEGAL_OFFICER" } } },
      },
      select: { user_id: true, full_name: true },
    })
    if (!officer) return NextResponse.json({ error: "Choose an active Legal Officer assigned to the case region." }, { status: 422 })

    const updated = await prisma.cases_tbl.update({
      where: { case_id: caseRecord.case_id },
      data: { assigned_to_id: officer.user_id },
      select: { assignedTo: { select: { user_id: true, full_name: true, email: true } } },
    })

    await logActivity({
      userId: BigInt(auth.session.user.id), action: EventAction.ASSIGN_CASE, entity: EntityType.CASE,
      entityId: caseRecord.case_id,
      description: `${caseRecord.assigned_to_id ? "Reassigned" : "Assigned"} case ${caseRecord.reference_number} to ${officer.full_name}`,
      meta: { changes: [{ field: "assigned_to_id", label: "Assigned Legal Officer", from: caseRecord.assigned_to_id?.toString() ?? null, to: officer.user_id.toString() }] },
      req: request,
    })
    return NextResponse.json(safeJson({ success: true, assignedTo: updated.assignedTo }))
  } catch (error) {
    console.error("CASE ASSIGNMENT ERROR", error)
    return NextResponse.json({ error: "Failed to assign case" }, { status: 500 })
  }
}
