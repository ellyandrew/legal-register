import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const roles = await prisma.roles.findMany({
    include: {
      rolePermissions: {
        include: {
          permission: true
        }
      }
    }
  })

  const permissions = await prisma.permissions.findMany()

  const formattedRoles = roles.map(r => ({
    role_id: r.role_id,
    name: r.name,
    permissions: r.rolePermissions.map(rp => rp.permission.key),
    description: r.description
  }))

  return NextResponse.json({
    roles: formattedRoles,
    permissions: permissions.map(p => p.key)
  })
}