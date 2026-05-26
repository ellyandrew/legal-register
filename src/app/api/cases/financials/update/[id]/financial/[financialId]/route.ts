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
        financialId: string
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
        PERMISSIONS.UPDATE_CASE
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

    const { id, financialId } = await context.params

    const caseId = BigInt(id)
    const financial_id = BigInt(financialId)
    const userId = BigInt(session.user.id)

    const body = await req.json()

    const amountClaimed = Number(
      body.amount_claimed || 0
    )

    const amountAwarded =
      body.amount_awarded !== undefined
        ? Number(body.amount_awarded)
        : null

    const costs =
      body.costs !== undefined
        ? Number(body.costs)
        : null

    const saving =
      amountClaimed -
      (amountAwarded || 0) -
      (costs || 0)

    const existing =
      await prisma.caseFinancial.findUnique({
        where: {
          case_id: caseId,
          financial_id: financial_id,
        },
      })

    if (!existing) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Financial record not found",
        },
        { status: 404 }
      )
    }

    const newData = {
      amount_claimed: amountClaimed,
      amount_awarded: amountAwarded,
      costs,
      saving,
    }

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

    await prisma.caseFinancial.update({
      where: {
        case_id: caseId,
      },
      data: newData,
    })

    await logActivity({
      userId,
      action: "FINANCIAL_UPDATED",
      entity: EntityType.CASE,
      entityId: caseId,
      description:
        "Updated case financials",
      meta: {
        changes,
      },
      req,
    })

    return NextResponse.json({
      success: true,
      message:
        "Financials updated successfully",
    })
  } catch (error) {
    console.error(
      "UPDATE FINANCIAL ERROR:",
      error
    )

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update financials",
      },
      { status: 500 }
    )
  }
}