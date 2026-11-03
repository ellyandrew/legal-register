import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { EventAction, EntityType } from "@/lib/constants/activity"

import { logActivity } from "@/lib/logger"

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {

  try {

    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { success: false , message: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await context.params

    const caseId = id
    const userId = BigInt(session.user.id)

    const body = await req.json()

    const caseExists = await prisma.cases_tbl.findUnique({
      where: {
        public_id: caseId
      }
    })

    if (!caseExists) {
      return NextResponse.json(
        { success: false , message: "Case not found" },
        { status: 404 }
      )
    }

    const hearing = await prisma.$transaction(async (tx) => {

      const created = await tx.hearing_tbl.create({
        data: {
          case_id: caseExists.case_id,
          hearing_date: new Date(body.hearing_date),
          hearing_time: body.hearing_time || null,
          next_date: body.next_date ? new Date(body.next_date) : null,
          next_time: body.next_time || null,
          remarks: body.remarks || null
        },
      })

      return created
    })

    await logActivity({
      userId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: caseExists.case_id,
      description: `Case hearing scheduled for ${body.hearing_date}`
    })

    return NextResponse.json({
      success: true,
      message: "Hearing created successfully"
    })

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { success: false , message: "Failed to create hearing" },
      { status: 500 }
    )
  }
}