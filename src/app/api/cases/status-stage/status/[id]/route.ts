import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { diffCases } from "@/lib/diff/caseDiff"

import { EventAction, EntityType } from "@/lib/constants/activity"

import { formatText } from "@/lib/helper/formatText"

export async function PUT(
  req: NextRequest,
  context: {
    params: Promise<{ 
        id: string
     }>
  }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      )
    }

    if (
      !hasPermission(
        session.user.permissions,
        PERMISSIONS.UPDATE_CASE_STATUS
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Action declined",
        },
        { status: 403 }
      )
    }

    const { id } = await context.params

    const caseId = id
    const userId = BigInt(session.user.id)
    const body = await req.json()
    const newStatus = body.status

    const existing = await prisma.cases_tbl.findUnique({
      where: {
        public_id: caseId,
      },
    })

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Case record not found",
        },
        { status: 404 }
      )
    }

    const newData = { status: newStatus }

    const changes = diffCases(
      existing,
      newData
    )

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message:
          "No changes detected",
      })
    }

    await prisma.cases_tbl.update({
      where: {
        case_id: existing.case_id,
      },
      data: newData,
    })

    await logActivity({
      userId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE,
      entityId: existing.case_id,
      description:
        `Updated case status to ${formatText(newStatus)}`,
      meta: {
        changes,
      },
      req,
    })

    return NextResponse.json({
      success: true,
      message:
        "Status updated successfully",
    })
  } catch (error) {
    console.error(
      "UPDATE STATUS ERROR:",
      error
    )

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update status",
      },
      { status: 500 }
    )
  }
}