import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {

    const regions = await prisma.region_tbl.findMany({
      select: {
        region_id: true,
        region_name: true
      },
      orderBy: {
        region_id: "asc"
      }
    })

    return NextResponse.json(regions)

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { error: "Failed to load regions" },
      { status: 500 }
    )
  }
}