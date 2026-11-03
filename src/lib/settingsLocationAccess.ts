import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function requireLocationPermission(permission?: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  const activeUser = await prisma.user_tbl.findFirst({ where: { user_id: BigInt(session.user.id), isActive: true }, select: { user_id: true } })
  if (!activeUser) return { response: NextResponse.json({ error: "User not found" }, { status: 404 }) }
  const required = permission ? [permission] : [PERMISSIONS.MANAGE_REGIONS, PERMISSIONS.MANAGE_STATIONS]
  if (!hasPermission(session.user.permissions ?? [], required)) return { response: NextResponse.json({ error: "Action declined" }, { status: 403 }) }
  return { session }
}

export function parsePositiveId(value: string) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}
