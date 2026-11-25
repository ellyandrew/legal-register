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
        PERMISSIONS.UPDATE_DIVISION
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

    // Database operations
    const existing = await prisma.court_divisions_tbl.findUnique({
      where: { division_id },
    })
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Division not found" },
        { status: 404 }
      )
    }

    if (existing.court_type !== court_type) {
      const linked = await prisma.court_divisions_tbl.findUnique({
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
      if (linked && (linked._count.cases > 0 || linked._count.case_codes > 0)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Court type cannot change while this division is linked to cases or case codes",
          },
          { status: 409 }
        )
      }
    }

    const updated = await prisma.court_divisions_tbl.update({
      where: { division_id },
      data: { division_name, court_type },
    })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.UPDATE,
      entity: EntityType.ORGANIZATION,
      entityId: BigInt(division_id),
      description:
        `Updated court division ${existing.division_name} (${existing.court_type}) ` +
        `to ${updated.division_name} (${updated.court_type})`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Division updated successfully",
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

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Division not found" },
        { status: 404 }
      )
    }

    console.error("UPDATE DIVISION ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update division" },
      { status: 500 }
    )
  }
}
