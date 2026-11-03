import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAuditAccess } from "@/lib/auditAccess"

export async function GET(request: NextRequest) {
  const access = await getAuditAccess()
  if ("error" in access) return NextResponse.json({ error: access.error }, { status: access.status })
  const params = request.nextUrl.searchParams
  const search = params.get("search")?.trim() ?? ""
  const entity = params.get("entity") ?? ""
  const action = params.get("action") ?? ""
  const from = params.get("from")
  const to = params.get("to")
  const where: any = { ...access.where }
  if (entity) where.entity = entity
  if (action) where.action = action
  if (from || to) where.createdAt = { ...(from && { gte: new Date(`${from}T00:00:00.000Z`) }), ...(to && { lte: new Date(`${to}T23:59:59.999Z`) }) }
  if (search) where.OR = [{ action: { contains: search } }, { entity: { contains: search } }, { description: { contains: search } }, { user: { full_name: { contains: search } } }, { user: { username: { contains: search } } }, { user: { email: { contains: search } } }]
  try {
    const logs = await prisma.event_log_tbl.findMany({ where, orderBy: { createdAt: "desc" }, take: 10000, include: { user: { select: { full_name: true, username: true, region: { select: { region_name: true } }, station: { select: { station_name: true } } } } } })
    const cell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""').replace(/[\r\n]+/g, " ")}"`
    const rows = [["Log ID", "Date & time", "User", "Username", "Action", "Entity", "Entity ID", "Description", "Region", "Station", "IP address", "User agent"], ...logs.map(log => [log.log_id, log.createdAt.toISOString(), log.user.full_name, log.user.username, log.action, log.entity, log.entity_id, log.description, log.user.region?.region_name, log.user.station?.station_name, log.ip_address, log.user_agent])]
    const csv = rows.map(row => row.map(cell).join(",")).join("\r\n")
    return new NextResponse(`\uFEFF${csv}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="audit-logs.csv"', "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("AUDIT LOG EXPORT ERROR", error)
    return NextResponse.json({ error: "Failed to export audit logs" }, { status: 500 })
  }
}
