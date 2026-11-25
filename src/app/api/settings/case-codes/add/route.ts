import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function POST(req: Request) {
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
        PERMISSIONS.CREATE_CASE_CODE
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    // Validation
    const body = await req.json()
    const division_id = Number(body?.division_id)
    const case_code = String(body?.case_code ?? "").trim()
    const description = String(body?.description ?? "").trim() || null

    if (!Number.isInteger(division_id) || division_id < 1) {
      return NextResponse.json(
        { success: false, message: "A valid division is required" },
        { status: 400 }
      )
    }
    if (!case_code) {
      return NextResponse.json(
        { success: false, message: "Case code is required" },
        { status: 400 }
      )
    }

    // Database operations
    const division = await prisma.court_divisions_tbl.findUnique({
      where: { division_id },
      select: { division_id: true, court_type: true },
    })
    if (!division) {
      return NextResponse.json(
        { success: false, message: "Division not found" },
        { status: 404 }
      )
    }

    const created = await prisma.case_codes_tbl.create({
      data: {
        case_code,
        description,
        division_id,
        court_type: division.court_type,
      },
    })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.CREATE,
      entity: EntityType.ORGANIZATION,
      entityId: BigInt(created.case_code_id),
      description: `Created case code ${created.case_code} for division ${division_id}`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Case code created successfully",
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

    console.error("CREATE CASE CODE ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to create case code" },
      { status: 500 }
    )
  }
}
