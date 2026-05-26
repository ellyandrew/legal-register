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
      partyId: string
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

    const { id, partyId } = await context.params

    const caseId = BigInt(id)
    const party_id = BigInt(partyId)
    const userId = BigInt(session.user.id)

    const body = await req.json()

    const { name, type } = body

    if (!name?.trim()) {
            return NextResponse.json(
                { success: false, message: "Party name is required"},
                { status: 400 }
            )
        }

        if (!["PLAINTIFF", "DEFENDANT"].includes(type)) {
            return NextResponse.json(
                { success: false, message: "Invalid party type"},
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

    // existing party
    const oldParty = await prisma.party_tbl.findUnique({
        where: {
          party_id: party_id,
        },
      })

    if (!oldParty) {
      return NextResponse.json(
        {
          success: false, message: "Party not found",
        },
        { status: 404 }
      )
    }

    const newData = {
      name,
      type,
    }

    const changes = diffCases(oldParty, newData)

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    // UPDATE
    await prisma.party_tbl.update({
        where: { party_id: party_id },
        data: newData,
      })

    await logActivity({
      userId,
      action: "PARTY_UPDATED",
      entity: EntityType.CASE,
      entityId: caseId,
      description: `Updated party information`,
      meta: {
        changes,
      },
      req,
    })

    return NextResponse.json({
      success: true, message: "Party updated successfully",
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update party",
      },
      { status: 500 }
    )
  }
}