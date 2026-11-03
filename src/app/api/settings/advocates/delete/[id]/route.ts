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

    if (!hasPermission(session.user.permissions, PERMISSIONS.DELETE_ADVOCATE)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const actorId = BigInt(session.user.id)

    const { id: public_id } = await params

    if (!public_id) {
      return NextResponse.json(
        { success: false, message: "Invalid advocate" },
        { status: 400 }
      )
    }

    const advocate = await prisma.advocates_tbl.findUnique({
      where: { public_id },
      include: {
        _count: {
          select: { caseAdvocateTbls: true },
        },
      },
    })

    if (!advocate) {
      return NextResponse.json(
        { success: false, message: "Advocate not found" },
        { status: 404 }
      )
    }

    const linked = advocate._count.caseAdvocateTbls

    if (linked > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete this advocate. They are assigned to ${linked} case${
            linked === 1 ? "" : "s"
          }. Set them to inactive instead`,
        },
        { status: 409 }
      )
    }

    await prisma.advocates_tbl.delete({
      where: { public_id },
    })

    await logActivity({
      userId: actorId,
      action: EventAction.DELETE,
      entity: EntityType.ADVOCATE,
      description: `Deleted ${advocate.is_external ? "external " : ""}advocate ${formatText(advocate.full_name)} of ${advocate.law_firm} (${advocate.email})`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Advocate deleted successfully",
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, message: "Advocate not found" },
          { status: 404 }
        )
      }

      if (error.code === "P2003") {
        return NextResponse.json(
          {
            success: false,
            message: "Cannot delete this advocate. They are assigned to existing cases",
          },
          { status: 409 }
        )
      }
    }

    console.error("DELETE ADVOCATE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}