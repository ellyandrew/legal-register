import { NextRequest, NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {

  try {

    const { id } = await context.params

    const docs = await prisma.attachment.findMany({
      where: {
        case_id: BigInt(id),
      },

      orderBy: {
        uploadedAt: "desc",
      },
    })

    return NextResponse.json(safeJson(docs))

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { message: "Failed to fetch documents" },
      { status: 500 }
    )
  }
}