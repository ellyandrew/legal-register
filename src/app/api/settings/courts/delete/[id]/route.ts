import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.DELETE_COURT)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const actorId = BigInt(session.user.id)

    const { id } = await params
    const court_id = Number(id)

    if (!Number.isInteger(court_id) || court_id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid court" },
        { status: 400 }
      )
    }

    const court = await prisma.court_tbl.findUnique({
      where: { court_id },
      include: {
        _count: {
          select: { cases: true },
        },
      },
    })

    if (!court) {
      return NextResponse.json(
        { success: false, message: "Court not found" },
        { status: 404 }
      )
    }

    if (court._count.cases > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete this court. It is linked to ${court._count.cases} case${
            court._count.cases === 1 ? "" : "s"
          }`,
        },
        { status: 409 }
      )
    }

    await prisma.court_tbl.delete({
      where: { court_id },
    })

    await logActivity({
      userId: actorId,
      action: EventAction.DELETE,
      entity: EntityType.COURT,
      description: `Deleted court ${formatText(court.court_name)} (${court.court_type})${
        court.location ? ` at ${formatText(court.location)}` : ""
      }`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Court deleted successfully",
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, message: "Court not found" },
          { status: 404 }
        )
      }
      
      if (error.code === "P2003") {
        return NextResponse.json(
          {
            success: false,
            message: "Cannot delete this court. It is linked to existing cases",
          },
          { status: 409 }
        )
      }
    }

    console.error("DELETE COURT ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}