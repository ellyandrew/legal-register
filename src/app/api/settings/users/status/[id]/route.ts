import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    if (
      !hasPermission(
        session.user.permissions,
        PERMISSIONS.UPDATE_USER
      )
    ) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await req.json()

    const userId = BigInt(id)
    const field = body.field // "active" | "inactive"

    const user = await prisma.user_tbl.findUnique({
      where: { user_id: userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    let updateData: any = {}
    let description = ""

    if (field === "active") {
      updateData = { isActive: true }
      description = `${user.username} activated`
    }

    if (field === "inactive") {
      updateData = { isActive: false }
      description = `${user.username} deactivated`
    }

    await prisma.user_tbl.update({
      where: { user_id: userId },
      data: updateData,
    })

    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.UPDATE,
      entity: EntityType.USER,
      description,
    })

    return NextResponse.json({
      success: true,
      message: "Status updated successfully",
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update status" },
      { status: 500 }
    )
  }
}