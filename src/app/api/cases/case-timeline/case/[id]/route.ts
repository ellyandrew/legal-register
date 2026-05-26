import { NextRequest, NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {

  try {

    const { id } = await context.params

    const timeline = await prisma.caseTimeline.findMany({
      where: {
        case_id: BigInt(id),
      },

      include: {
        createdBy: {
          select: {
            full_name: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(timeline)

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { message: "Failed to fetch timeline" },
      { status: 500 }
    )
  }
}