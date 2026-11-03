import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireLocationPermission } from "@/lib/settingsLocationAccess"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function GET() {
  const auth = await requireLocationPermission()
  if ("response" in auth) return auth.response
  try {
    const regions = await prisma.region_tbl.findMany({
      orderBy: { region_name: "asc" },
      include: {
        stations: { orderBy: { station_name: "asc" }, include: { _count: { select: { users: true, cases: true } } } },
        _count: { select: { stations: true, users: true, cases: true } },
      },
    })
    return NextResponse.json({ regions })
  } catch (error) {
    console.error("REGIONS LIST ERROR", error)
    return NextResponse.json({ error: "Failed to load regions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireLocationPermission("MANAGE_REGIONS")
  if ("response" in auth) return auth.response
  try {
    const name = String((await request.json())?.region_name ?? "").trim()
    if (!name || name.length > 191) return NextResponse.json({ error: "Enter a region name of 1–191 characters." }, { status: 400 })
    const duplicate = await prisma.region_tbl.findUnique({ where: { region_name: name }, select: { region_id: true } })
    if (duplicate) return NextResponse.json({ error: "A region with this name already exists." }, { status: 409 })
    const region = await prisma.region_tbl.create({ data: { region_name: name } })
    await logActivity({ userId: BigInt(auth.session.user.id), action: EventAction.CREATE, entity: EntityType.REGION, entityId: BigInt(region.region_id), description: `Created region ${region.region_name}`, req: request })
    return NextResponse.json({ region }, { status: 201 })
  } catch (error) {
    console.error("REGION CREATE ERROR", error)
    return NextResponse.json({ error: "Failed to create region" }, { status: 500 })
  }
}
