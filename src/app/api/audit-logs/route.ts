import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"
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
  const page = Math.max(1, Number(params.get("page")) || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get("limit")) || 20))
  const where: any = { ...access.where }
  if (entity) where.entity = entity
  if (action) where.action = action
  if (from || to) where.createdAt = {
    ...(from && { gte: new Date(`${from}T00:00:00.000Z`) }),
    ...(to && { lte: new Date(`${to}T23:59:59.999Z`) }),
  }
  if (search) where.OR = [
    { action: { contains: search } }, { entity: { contains: search } },
    { description: { contains: search } }, { user: { full_name: { contains: search } } },
    { user: { username: { contains: search } } }, { user: { email: { contains: search } } },
  ]

  try {
    const [logs, total, actions, entities] = await Promise.all([
      prisma.event_log_tbl.findMany({
        where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit,
        select: {
          log_id: true, user_id: true, action: true, entity: true, entity_id: true,
          description: true, ip_address: true, user_agent: true, createdAt: true,
          user: { select: { full_name: true, username: true, email: true, region: { select: { region_name: true } }, station: { select: { station_name: true } }, user_roles: { select: { role: { select: { name: true } } } } } },
        },
      }),
      prisma.event_log_tbl.count({ where }),
      prisma.event_log_tbl.findMany({ where: access.where, distinct: ["action"], select: { action: true }, orderBy: { action: "asc" } }),
      prisma.event_log_tbl.findMany({ where: access.where, distinct: ["entity"], select: { entity: true }, orderBy: { entity: "asc" } }),
    ])
    return NextResponse.json(safeJson({
      data: logs.map(log => ({ ...log, roles: log.user.user_roles.map(item => item.role.name), location: [log.user.station?.station_name, log.user.region?.region_name].filter(Boolean).join(" · ") || "—" })),
      filters: { actions: actions.map(item => item.action), entities: entities.map(item => item.entity) },
      pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    }))
  } catch (error) {
    console.error("AUDIT LOG LIST ERROR", error)
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 })
  }
}
