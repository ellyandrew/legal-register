import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { diffCases } from "@/lib/diff/caseDiff"
import { EventAction, EntityType } from "@/lib/constants/activity"

export async function PUT(
  req: NextRequest,
  context: {
    params: Promise<{ id: string; hearingId: string }>
  }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json(
        { success: false , message: "User Unauthorized" },
        { status: 401 }
      )
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_HEARING)) {
      return NextResponse.json(
        { success: false , message: "Action declined" },
        { status: 403 }
      )
    }

    const { id, hearingId } = await context.params

    const caseId = id
    const hearing_id = BigInt(hearingId)
    const userId = BigInt(session.user.id)

    const body = await req.json()

    const existingCase = await prisma.cases_tbl.findUnique({
      where: { public_id: caseId },
    })

    if (!existingCase) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      )
    }

    const existingHearing = await prisma.hearing_tbl.findUnique({
      where: { hearing_id },
    })

    if (!existingHearing) {
      return NextResponse.json(
        { success: false, message: "Hearing not found" },
        { status: 404 }
      )
    }

    const newData = {
      hearing_date: body.hearing_date
        ? new Date(body.hearing_date)
        : existingHearing.hearing_date,

      hearing_time: body.hearing_time ?? null,

      next_date: body.next_date
        ? new Date(body.next_date)
        : null,

      next_time: body.next_time ?? null,

      remarks: body.remarks ?? null,
    }

    const changes = diffCases(existingHearing, newData)

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    const updated = await prisma.$transaction(async (tx) => {
      return tx.hearing_tbl.update({
        where: { hearing_id },
        data: newData,
      })
    })

    await logActivity({
      userId,
      action: EventAction.UPDATE,
      entity: EntityType.HEARING,
      entityId: hearing_id,
      description: `Updated hearing details`,
      meta: {
        changes,
      },
    })

    return NextResponse.json({
      success: true,
      message: "Hearing updated successfully"
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      { success: false, message: "Failed to update hearing" },
      { status: 500 }
    )
  }
}