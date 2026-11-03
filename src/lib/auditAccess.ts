import { getServerSession } from "next-auth"
import type { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function getAuditAccess() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { error: "Unauthorized", status: 401 as const }
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.VIEW_AUDIT_LOGS)) {
    return { error: "Action declined", status: 403 as const }
  }
  const user = await prisma.user_tbl.findUnique({
    where: { user_id: BigInt(session.user.id) },
    select: { isActive: true, region_id: true, station_id: true },
  })
  if (!user?.isActive) return { error: "User not found", status: 404 as const }

  const roles = session.user.roles ?? []
  const unrestricted = roles.some(role => ["SUPER_ADMIN", "HOD_LEGAL"].includes(role))
  const where: Prisma.event_log_tblWhereInput = {}
  if (!unrestricted) {
    if (roles.includes("REGIONAL_LEGAL_OFFICER") && user.region_id) where.user = { region_id: user.region_id }
    else if (user.station_id) where.user = { station_id: user.station_id }
    else return { error: "User location not assigned", status: 403 as const }
  }
  return { where }
}
