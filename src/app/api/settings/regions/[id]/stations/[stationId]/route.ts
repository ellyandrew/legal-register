import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireLocationPermission, parsePositiveId } from "@/lib/settingsLocationAccess"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

type Context = { params: Promise<{ id: string; stationId: string }> }

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await requireLocationPermission("MANAGE_STATIONS")
  if ("response" in auth) return auth.response
  const { id: regionValue, stationId: stationValue } = await context.params
  const regionId = parsePositiveId(regionValue), stationId = parsePositiveId(stationValue)
  if (!regionId || !stationId) return NextResponse.json({ error: "Invalid region or station ID" }, { status: 400 })
  try {
    const current = await prisma.station_tbl.findFirst({ where: { station_id: stationId, region_id: regionId } })
    if (!current) return NextResponse.json({ error: "Station not found in this region" }, { status: 404 })
    const name = String((await request.json())?.station_name ?? "").trim()
    if (!name || name.length > 191) return NextResponse.json({ error: "Enter a station name of 1–191 characters." }, { status: 400 })
    const duplicate = await prisma.station_tbl.findFirst({ where: { region_id: regionId, station_name: name, NOT: { station_id: stationId } }, select: { station_id: true } })
    if (duplicate) return NextResponse.json({ error: "A station with this name already exists in this region." }, { status: 409 })
    const station = await prisma.station_tbl.update({ where: { station_id: stationId }, data: { station_name: name } })
    await logActivity({ userId: BigInt(auth.session.user.id), action: EventAction.UPDATE, entity: EntityType.STATION, entityId: BigInt(stationId), description: `Updated station ${current.station_name} to ${name}`, meta: { changes: [{ field: "station_name", label: "Station name", from: current.station_name, to: name }] }, req: request })
    return NextResponse.json({ station })
  } catch (error) {
    console.error("STATION UPDATE ERROR", error)
    return NextResponse.json({ error: "Failed to update station" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireLocationPermission("MANAGE_STATIONS")
  if ("response" in auth) return auth.response
  const { id: regionValue, stationId: stationValue } = await context.params
  const regionId = parsePositiveId(regionValue), stationId = parsePositiveId(stationValue)
  if (!regionId || !stationId) return NextResponse.json({ error: "Invalid region or station ID" }, { status: 400 })
  try {
    const station = await prisma.station_tbl.findFirst({ where: { station_id: stationId, region_id: regionId }, include: { _count: { select: { users: true, cases: true } } } })
    if (!station) return NextResponse.json({ error: "Station not found in this region" }, { status: 404 })
    if (station._count.users || station._count.cases) return NextResponse.json({ error: `Cannot delete this station while it has ${station._count.users} users or ${station._count.cases} cases. Reassign those records first.` }, { status: 409 })
    await prisma.station_tbl.delete({ where: { station_id: stationId } })
    await logActivity({ userId: BigInt(auth.session.user.id), action: EventAction.DELETE, entity: EntityType.STATION, entityId: BigInt(stationId), description: `Deleted station ${station.station_name}`, req: request })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("STATION DELETE ERROR", error)
    return NextResponse.json({ error: "Failed to delete station" }, { status: 500 })
  }
}
