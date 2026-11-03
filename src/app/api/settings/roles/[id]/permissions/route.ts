import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EventAction, EntityType } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"

export async function PUT( req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.ASSIGN_PERMISSION)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params //unwrap it first

    const actorId = BigInt(session.user.id)
    const roleId = Number(id)
    const { permissions } = await req.json()

    const checking = await prisma.roles.findUnique({
        where: { role_id: roleId }
    })

    if (!checking) {
        return NextResponse.json(
            { error: "No role found" },
            { status: 404 }
        )
    }

    const existing = await prisma.role_permissions.findMany({
      where: { role_id: roleId },
      include: { permission: true }
    })

    const oldKeys = existing.map(p => p.permission.key)

    const perms = await prisma.permissions.findMany({
      where: {
        key: { in: permissions }
      }
    })

    const newKeys = permissions

    const added = newKeys.filter((k: string) => !oldKeys.includes(k))
    const removed = oldKeys.filter((k: string) => !newKeys.includes(k))

    if (added.length === 0 && removed.length === 0) {
      return NextResponse.json({ success: true, message: "No changes" })
    }

    await prisma.$transaction(async (tx) => {
      await tx.role_permissions.deleteMany({
        where: { role_id: roleId }
      })

      await tx.role_permissions.createMany({
        data: perms.map(p => ({
          role_id: roleId,
          permission_id: p.permission_id
        }))
      })
    })

    // Log the activity
    const changes = []

    if (added.length > 0 || removed.length > 0) {
          changes.push({
            field: "Keys",
            label: "Permissions",
            from: oldKeys,
            to: newKeys,
            added,
            removed
          })
        }

    await logActivity({
      userId: actorId,
      entity: EntityType.USER,
      action: EventAction.UPDATE,
      description: `Updated permissions for ${formatText(checking.name)} role`,
      meta: {
        changes
      },
      req
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { error: "Failed to update permissions" },
      { status: 500 }
    )
  }
}