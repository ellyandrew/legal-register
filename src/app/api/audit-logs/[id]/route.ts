import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"
import { getAuditAccess } from "@/lib/auditAccess"

export async function GET(_request: Request, context: RouteContext<"/api/audit-logs/[id]">) {
  const access = await getAuditAccess()
  if ("error" in access) return NextResponse.json({ error: access.error }, { status: access.status })
  const { id } = await context.params
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Invalid audit log ID" }, { status: 400 })
  try {
    const log = await prisma.event_log_tbl.findFirst({
      where: { log_id: BigInt(id), ...access.where },
      include: { user: { select: { full_name: true, username: true, email: true, region: { select: { region_name: true } }, station: { select: { station_name: true } }, user_roles: { select: { role: { select: { name: true } } } } } } },
    })
    if (!log) return NextResponse.json({ error: "Audit log not found" }, { status: 404 })
    return NextResponse.json(safeJson({ ...log, roles: log.user.user_roles.map(item => item.role.name), location: [log.user.station?.station_name, log.user.region?.region_name].filter(Boolean).join(" · ") || "—" }))
  } catch (error) {
    console.error("AUDIT LOG DETAIL ERROR", error)
    return NextResponse.json({ error: "Failed to fetch audit log" }, { status: 500 })
  }
}
