import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireLocationPermission, parsePositiveId } from "@/lib/settingsLocationAccess"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await requireLocationPermission("MANAGE_REGIONS")
  if ("response" in auth) return auth.response
  const { id: value } = await context.params
  const regionId = parsePositiveId(value)
  if (!regionId) return NextResponse.json({ error: "Invalid region ID" }, { status: 400 })
  try {
    const name = String((await request.json())?.region_name ?? "").trim()
    if (!name || name.length > 191) return NextResponse.json({ error: "Enter a region name of 1–191 characters." }, { status: 400 })
    const current = await prisma.region_tbl.findUnique({ where: { region_id: regionId } })
    if (!current) return NextResponse.json({ error: "Region not found" }, { status: 404 })
    const duplicate = await prisma.region_tbl.findFirst({ where: { region_name: name, NOT: { region_id: regionId } }, select: { region_id: true } })
    if (duplicate) return NextResponse.json({ error: "A region with this name already exists." }, { status: 409 })
    const region = await prisma.region_tbl.update({ where: { region_id: regionId }, data: { region_name: name } })
    await logActivity({ userId: BigInt(auth.session.user.id), action: EventAction.UPDATE, entity: EntityType.REGION, entityId: BigInt(region.region_id), description: `Updated region ${current.region_name} to ${name}`, meta: { changes: [{ field: "region_name", label: "Region name", from: current.region_name, to: name }] }, req: request })
    return NextResponse.json({ region })
  } catch (error) {
    console.error("REGION UPDATE ERROR", error)
    return NextResponse.json({ error: "Failed to update region" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireLocationPermission("MANAGE_REGIONS")
  if ("response" in auth) return auth.response
  const { id: value } = await context.params
  const regionId = parsePositiveId(value)
  if (!regionId) return NextResponse.json({ error: "Invalid region ID" }, { status: 400 })
  try {
    const region = await prisma.region_tbl.findUnique({ where: { region_id: regionId }, include: { _count: { select: { stations: true, users: true, cases: true } } } })
    if (!region) return NextResponse.json({ error: "Region not found" }, { status: 404 })
    const { stations, users, cases } = region._count
    if (stations || users || cases) return NextResponse.json({ error: `Cannot delete this region while it has ${stations} stations, ${users} users, or ${cases} cases. Move or remove those records first.` }, { status: 409 })
    await prisma.region_tbl.delete({ where: { region_id: regionId } })
    await logActivity({ userId: BigInt(auth.session.user.id), action: EventAction.DELETE, entity: EntityType.REGION, entityId: BigInt(regionId), description: `Deleted region ${region.region_name}`, req: request })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("REGION DELETE ERROR", error)
    return NextResponse.json({ error: "Failed to delete region" }, { status: 500 })
  }
}
