import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function PUT(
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
        PERMISSIONS.UPDATE_CASE_CODE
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

    const body = await req.json()
    const case_code = String(body?.case_code ?? "").trim()
    const description = String(body?.description ?? "").trim() || null
    if (!case_code) {
      return NextResponse.json(
        { success: false, message: "Case code is required" },
        { status: 400 }
      )
    }

    // Database operations
    const existing = await prisma.case_codes_tbl.findUnique({
      where: { case_code_id },
    })
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Case code not found" },
        { status: 404 }
      )
    }

    const updated = await prisma.case_codes_tbl.update({
      where: { case_code_id },
      data: { case_code, description },
    })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.UPDATE,
      entity: EntityType.ORGANIZATION,
      entityId: BigInt(case_code_id),
      description: `Updated case code ${existing.case_code} to ${updated.case_code}`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Case code updated successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This case code already exists in this division",
        },
        { status: 409 }
      )
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Case code not found" },
        { status: 404 }
      )
    }

    console.error("UPDATE CASE CODE ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update case code" },
      { status: 500 }
    )
  }
}
