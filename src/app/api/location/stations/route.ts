import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {

  try {

    const { searchParams } = new URL(req.url)
    const region = searchParams.get("region")

    if (!region) {
      return NextResponse.json(
        { error: "Directorate ID is required" },
        { status: 400 }
      )
    }

    const stations = await prisma.station_tbl.findMany({
      where: {
        region_id: Number(region)
      },
      select: {
        station_id: true,
        station_name: true
      },
      orderBy: {
        station_name: "asc"
      }
    })

    return NextResponse.json(stations)

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { error: "Failed to load stations" },
      { status: 500 }
    )
  }
}