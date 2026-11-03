import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.DELETE_ROLE)) {
      return NextResponse.json({ error: "Action declined" }, { status: 403 })
    }

    const { id } = await params //unwrap it first

    const actorId = BigInt(session.user.id)
    const roleId = Number(id)

    const role = await prisma.roles.findUnique({
      where: { role_id: roleId }
    })

    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    if (role.name === "HOD_LEGAL" || role.name === "REGIONAL_LEGAL_OFFICER" || role.name === "LEGAL_OFFICER" || role.name === "LEGAL_CLERK") {
        return NextResponse.json(
        { error: "This role is protected and cannot be deleted" },
        { status: 403 }
        )
    }

    const usersUsingRole = await prisma.user_roles.count({
      where: { role_id: roleId }
    })

    if (usersUsingRole > 0) {
      return NextResponse.json(
        { error: "Role is assigned to users and cannot be deleted" },
        { status: 400 }
      )
    }

    await prisma.$transaction(async (tx) => {
      await tx.role_permissions.deleteMany({
        where: { role_id: roleId }
      })

      await tx.roles.delete({
        where: { role_id: roleId }
      })
    })

    // Log activity
    await logActivity({
      userId: actorId,
      entity: EntityType.ROLE,
      action: EventAction.DELETE,
      description: `Deleted role: ${formatText(role.name)}`,
      meta: {
        changes: [
          {
            field: "Role Name",
            from: role.name,
            to: null
          }
        ]

      },
      req
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: "Failed to delete role" },
      { status: 500 }
    )
  }
}