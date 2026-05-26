import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {

    const clusters = await prisma.cluster_tbl.findMany({
      orderBy: {
        name: "asc"
      },
      select: {
        cluster_id: true,
        code: true,
        name: true,
        is_active: true,
        description: true,
        createdAt: true
      }
    })

    return NextResponse.json({
      clusters
    })

  } catch (error) {

    console.error("FETCH CLUSTERS ERROR:", error)

    return NextResponse.json(
      {
        error: "Failed to fetch clusters"
      },
      {
        status: 500
      }
    )
  }
}