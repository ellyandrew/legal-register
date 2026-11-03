import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const userId = BigInt(id)
    const actingId = BigInt(session.user.id)

    const body = await req.json()
    const { region_id, station_id } = body

    if (!region_id || !station_id) {
      return NextResponse.json(
        { error: "Region and Station are required" },
        { status: 400 }
      )
    }

    const user = await prisma.user_tbl.findUnique({
      where: { user_id: userId },
      include: {
        region: true,
        station: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const [newRegion, newStation] = await Promise.all([
      prisma.region_tbl.findUnique({
        where: { region_id: Number(region_id) },
      }),
      prisma.station_tbl.findUnique({
        where: { station_id: Number(station_id) },
      }),
    ])

    await prisma.user_tbl.update({
      where: { user_id: userId },
      data: {
        region_id: Number(region_id),
        station_id: Number(station_id),
      },
    })

    const changes = []

    if (
      user.region_id !== Number(region_id) ||
      user.station_id !== Number(station_id)
    ) {
      changes.push({
        field: "location",
        from: `Region: ${user.region?.region_name || "N/A"}, Station: ${user.station?.station_name || "N/A"}`,
        to: `Region: ${newRegion?.region_name || "N/A"}, Station: ${newStation?.station_name || "N/A"}`,
      })
    }

    if (changes.length > 0) {
      await logActivity({
        userId: actingId,
        action: EventAction.UPDATE,
        entityId: userId,
        entity: EntityType.USER,
        description: `updated user location`,
        meta: { changes },
        req,
      })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error("UPDATE USER LOCATION ERROR:", error)

    return NextResponse.json(
      { error: "Failed to update location" },
      { status: 500 }
    )
  }
}