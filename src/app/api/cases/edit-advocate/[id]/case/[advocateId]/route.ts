import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { diffCases } from "@/lib/diff/caseDiff"
import { EntityType } from "@prisma/client"

export async function PUT(
  req: NextRequest,
  context: {
    params: Promise<{
      id: string
      advocateId: string
    }>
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

    if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)) {
      return NextResponse.json(
        { success: false , message: "Action declined" },
        { status: 403 }
      )
    }

    const { id, advocateId } = await context.params

    const caseId = BigInt(id)
    const advocate_id = BigInt(advocateId)
    const userId = BigInt(session.user.id)

    const body = await req.json()

    const { name, side } = body

    if (!name?.trim()) {
            return NextResponse.json(
                { success: false, message: "Advocate name is required"},
                { status: 400 }
            )
        }

        if (!["PLAINTIFF", "DEFENDANT"].includes(side)) {
            return NextResponse.json(
                { success: false, message: "Invalid advocate side"},
                { status: 400 }
            )
        }

    // existing case
    const existingCase = await prisma.cases_tbl.findUnique({
        where: { case_id: caseId },
      })

    if (!existingCase) {
      return NextResponse.json(
        {
          success: false, message: "Case not found",
        },
        { status: 404 }
      )
    }

    // existing advocate
    const oldAdvocate = await prisma.advocate_tbl.findUnique({
        where: {
          advocate_id: advocate_id,
        },
      })

    if (!oldAdvocate) {
      return NextResponse.json(
        {
          success: false, message: "Advocate not found",
        },
        { status: 404 }
      )
    }

    const newData = {
      name,
      side,
    }

    const changes = diffCases(oldAdvocate, newData)

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    // UPDATE
    await prisma.advocate_tbl.update({
        where: { advocate_id: advocate_id },
        data: newData,
      })

    await logActivity({
      userId,
      action: "ADVOCATE_UPDATED",
      entity: EntityType.CASE,
      entityId: caseId,
      description: `Updated advocate information`,
      meta: {
        changes,
      },
      req,
    })

    return NextResponse.json({
      success: true, message: "Advocate updated successfully",
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update advocate",
      },
      { status: 500 }
    )
  }
}