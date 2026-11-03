import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireLocationPermission, parsePositiveId } from "@/lib/settingsLocationAccess"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

type Context = { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, context: Context) {
  const auth = await requireLocationPermission("MANAGE_STATIONS")
  if ("response" in auth) return auth.response
  const { id: value } = await context.params
  const regionId = parsePositiveId(value)
  if (!regionId) return NextResponse.json({ error: "Invalid region ID" }, { status: 400 })
  try {
    const region = await prisma.region_tbl.findUnique({ where: { region_id: regionId }, select: { region_id: true, region_name: true } })
    if (!region) return NextResponse.json({ error: "Region not found" }, { status: 404 })
    const name = String((await request.json())?.station_name ?? "").trim()
    if (!name || name.length > 191) return NextResponse.json({ error: "Enter a station name of 1–191 characters." }, { status: 400 })
    const duplicate = await prisma.station_tbl.findFirst({ where: { region_id: regionId, station_name: name }, select: { station_id: true } })
    if (duplicate) return NextResponse.json({ error: "A station with this name already exists in this region." }, { status: 409 })
    const station = await prisma.station_tbl.create({ data: { station_name: name, region_id: regionId } })
    await logActivity({ userId: BigInt(auth.session.user.id), action: EventAction.CREATE, entity: EntityType.STATION, entityId: BigInt(station.station_id), description: `Created station ${name} in ${region.region_name}`, req: request })
    return NextResponse.json({ station }, { status: 201 })
  } catch (error) {
    console.error("STATION CREATE ERROR", error)
    return NextResponse.json({ error: "Failed to create station" }, { status: 500 })
  }
}
