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
        PERMISSIONS.CREATE_DIVISION
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    // Validation
    const body = await req.json()
    const division_name = String(body?.division_name ?? "").trim()
    const court_type = String(body?.court_type ?? "").trim()
    if (!division_name || !court_type) {
      return NextResponse.json(
        {
          success: false,
          message: "Division name and court type are required",
        },
        { status: 400 }
      )
    }

    // Database operation
    const division = await prisma.court_divisions_tbl.create({
      data: {
        division_name,
        court_type,
      },
    })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.CREATE,
      entity: EntityType.ORGANIZATION,
      entityId: BigInt(division.division_id),
      description: `Created court division ${division.division_name} (${division.court_type})`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Division created successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This division already exists for that court type",
        },
        { status: 409 }
      )
    }

    console.error("CREATE DIVISION ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to create division" },
      { status: 500 }
    )
  }
}
