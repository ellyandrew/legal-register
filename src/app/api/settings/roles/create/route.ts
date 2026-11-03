import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"

export async function POST(req: Request) {

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_ROLE)) {
      return NextResponse.json({ error: "Action declined" }, { status: 403 })
    }

    const userId = BigInt(session.user.id);

    const { name, description } = await req.json()

    const existingRole = await prisma.roles.findUnique({ where: { name } })

    if (existingRole) {
      return NextResponse.json({ error: "Role name already exists" }, { status: 400 })
    }

    const role = await prisma.roles.create({
      data: { name, description }
    })

    // Log activity
    await logActivity({
      userId: userId,
      entity: EntityType.ROLE,
      action: EventAction.CREATE,
      description: `Created new role: ${formatText(name)}`,
      req
    })


    return NextResponse.json({ success: true})

  } catch (error) {
    return NextResponse.json({ error: "Failed to create role" }, { status: 500 })
  }
}