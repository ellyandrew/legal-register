import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"

const COURT_TYPES = [
  "Supreme Court",
  "Court of Appeal",
  "High Court",
  "Employment and Labour Relations Court",
  "Environment and Land Court",
  "Magistrate Court",
  "Kadhi Court",
  "Tribunal",
  "Small Claims Court",
]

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
    if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_COURT)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    // Validation
    const court_id = Number((await params).id)
    if (!Number.isInteger(court_id) || court_id < 1) {
      return NextResponse.json(
        { success: false, message: "Invalid court" },
        { status: 400 }
      )
    }

    const body = await req.json()
    const court_name = String(body?.court_name ?? "").trim()
    const court_type = String(body?.court_type ?? "").trim()
    const location = String(body?.location ?? "").trim() || null
    if (!court_name || !court_type) {
      return NextResponse.json(
        { success: false, message: "Court name and court type are required" },
        { status: 400 }
      )
    }
    if (!COURT_TYPES.includes(court_type)) {
      return NextResponse.json(
        { success: false, message: "Invalid court type selected" },
        { status: 400 }
      )
    }

    // Database operations
    const existing = await prisma.court_tbl.findUnique({
      where: { court_id },
      include: { _count: { select: { cases: true } } },
    })
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Court not found" },
        { status: 404 }
      )
    }
    if (existing.court_type !== court_type && existing._count.cases > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Court type cannot change while the court is linked to cases",
        },
        { status: 409 }
      )
    }

    const updated = await prisma.court_tbl.update({
      where: { court_id },
      data: { court_name, court_type, location },
    })

    // Activity log
    await logActivity({
      userId: BigInt(session.user.id),
      action: EventAction.UPDATE,
      entity: EntityType.COURT,
      entityId: BigInt(court_id),
      description:
        `Updated court ${formatText(existing.court_name)} ` +
        `(${existing.court_type}) to ${formatText(updated.court_name)} ` +
        `(${updated.court_type})${updated.location ? ` at ${formatText(updated.location)}` : ""}`,
      req,
    })

    // Response
    return NextResponse.json({
      success: true,
      message: "Court updated successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "This court already exists at that location" },
        { status: 409 }
      )
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Court not found" },
        { status: 404 }
      )
    }

    console.error("UPDATE COURT ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to update court" },
      { status: 500 }
    )
  }
}
