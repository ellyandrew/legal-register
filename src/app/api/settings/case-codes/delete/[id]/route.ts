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
        PERMISSIONS.DELETE_CASE_CODE
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    // Validation
    const case_code_id = Number((await params).id)
    if (!Number.isInteger(case_code_id) || case_code_id < 1) {
      return NextResponse.json(
        { success: false, message: "Invalid case code" },
        { status: 400 }
      )
    }

    // Database operations
    const caseCode = await prisma.case_codes_tbl.findUnique({
      where: { case_code_id },
      include: { _count: { select: { cases: true } } },
    })
    if (!caseCode) {
      return NextResponse.json(
        { success: false, message: "Case code not found" },
        { status: 404 }
      )
    }
    if (caseCode._count.cases > 0) {
      return NextResponse.json(
        { success: false, message: "Cannot delete a case code linked to cases" },
        { status: 409 }
      )
    }

    await prisma.case_codes_tbl.delete({ where: { case_code_id } })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.DELETE,
      entity: EntityType.ORGANIZATION,
      entityId: BigInt(case_code_id),
      description: `Deleted case code ${caseCode.case_code}`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Case code deleted successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Case code not found" },
        { status: 404 }
      )
    }

    console.error("DELETE CASE CODE ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to delete case code" },
      { status: 500 }
    )
  }
}
