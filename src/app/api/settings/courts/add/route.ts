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

const DUPLICATE_MESSAGE = "This court already exists at that location"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_COURT)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const actorId = BigInt(session.user.id)

    const body = await req.json()

    let { court_name, court_type, location } = body

    court_name = court_name?.trim()
    court_type = court_type?.trim()
    location = location?.trim() || null

    if (!court_name || !court_type) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      )
    }

    if (!COURT_TYPES.includes(court_type)) {
      return NextResponse.json(
        { success: false, message: "Invalid court type selected" },
        { status: 400 }
      )
    }

    const existingCourt = await prisma.court_tbl.findFirst({
      where: {
        court_name: { equals: court_name },
        location: location
          ? { equals: location }
          : null,
      },
    })

    if (existingCourt) {
      return NextResponse.json(
        { success: false, message: DUPLICATE_MESSAGE },
        { status: 409 }
      )
    }

    const court = await prisma.court_tbl.create({
      data: {
        court_name,
        court_type,
        location,
      },
    })

    // LOG ACTIVITY
    await logActivity({
      userId: actorId,
      action: EventAction.CREATE,
      entity: EntityType.COURT,
      description: `Created court ${formatText(court.court_name)} (${court.court_type})${
        court.location ? ` at ${formatText(court.location)}` : ""
      }`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Court created successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: DUPLICATE_MESSAGE },
        { status: 409 }
      )
    }

    console.error("CREATE COURT ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}