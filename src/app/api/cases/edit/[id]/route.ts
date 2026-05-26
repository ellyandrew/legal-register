import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { diffCases } from "@/lib/diff/caseDiff"

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {

  try {

    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json(
        { success: false, message: "User Unauthorized" },
        { status: 401 }
      )
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)) {
      return NextResponse.json(
        { success: false, message: "Action declined" },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const caseId = BigInt(id)

    const userId = BigInt(session.user.id)

    const body = await req.json()

    const existing = await prisma.cases_tbl.findFirst({
      where: {
        AND: [
          {
            OR: [
              {
                case_number:
                  body.case_number.trim(),
              },
              {
                reference_number:
                  body.reference_number.trim(),
              },
            ],
          },

          {
            NOT: {
              case_id: caseId,
            },
          },
        ],
      },
    })

    if (existing) {
      if (existing.case_number === body.case_number.trim()) {
        return NextResponse.json(
          { success: false, message: "Case number already exists" },
          { status: 400 }
        )
      }

      if (existing.reference_number === body.reference_number.trim()) {
        return NextResponse.json(
          { success: false, message: "Reference number already exists" },
          { status: 400 }
        )
      }
    }

    const oldCase = await prisma.cases_tbl.findUnique({
      where: { case_id: caseId },
    })

    if (!oldCase) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      )
    }

    const newData = {
      case_number: body.case_number,
      reference_number: body.reference_number,
      primary_party: body.primary_party,
      court_station: body.court_station,
      date_filed: new Date(body.date_filed),

      incident_type: body.incident_type || null,
      wildlife_species: body.wildlife_species || null,
      nature_of_claim: body.nature_of_claim || null,
      claimant_id: body.claimant_id || null,

      cause_of_action: body.cause_of_action || null,
    }

    const changes = diffCases(oldCase, newData)

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    const updated = await prisma.cases_tbl.update({
      where: { case_id: caseId },
      data: newData,
    })

    // log
    await logActivity({
      userId,
      action: "CASE_DETAILS_UPDATED",
      entity: "CASE",
      entityId: caseId,
      description: `Updated case details of ${body.case_number}`,
      meta: { changes },
      req,
    })

    return NextResponse.json({
      success: true, message: "Case updated successfully",
    })

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { success: false, message: "Failed to update case" },
      { status: 500 }
    )
  }
}