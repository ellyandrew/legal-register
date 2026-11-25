import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || !session.user.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Authorization
    if (
      !hasPermission(
        session.user.permissions,
        PERMISSIONS.DELETE_DIVISION
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    // Validation
    const division_id = Number((await params).id)
    if (!Number.isInteger(division_id) || division_id < 1) {
      return NextResponse.json(
        { success: false, message: "Invalid division" },
        { status: 400 }
      )
    }

    // Database operations
    const division = await prisma.court_divisions_tbl.findUnique({
      where: { division_id },
      include: {
        _count: {
          select: {
            cases: true,
            case_codes: true,
          },
        },
      },
    })

    if (!division) {
      return NextResponse.json(
        { success: false, message: "Division not found" },
        { status: 404 }
      )
    }

    if (division._count.cases || division._count.case_codes) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot delete a division linked to cases or case codes",
        },
        { status: 409 }
      )
    }

    await prisma.court_divisions_tbl.delete({
      where: { division_id },
    })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.DELETE,
      entity: EntityType.ORGANIZATION,
      entityId: BigInt(division_id),
      description:
        `Deleted court division ${division.division_name} ` +
        `(${division.court_type})`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Division deleted successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Division not found" },
        { status: 404 }
      )
    }

    console.error("DELETE DIVISION ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete division" },
      { status: 500 }
    )
  }
}
