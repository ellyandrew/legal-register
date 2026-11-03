import { NextResponse } from "next/server"
import { CaseStage, CaseStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { authorizeCase } from "@/lib/helper/caseParties"

// app/api/cases/[id]/submit/route.ts
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const parties = await prisma.party_tbl.count({
      where: { case_id: auth.case_id },
    })

    if (parties === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Add at least one party before finishing the registration",
        },
        { status: 400 }
      )
    }

    // only flips a draft, so pressing the button twice cannot register it twice
    const result = await prisma.cases_tbl.updateMany({
      where: { case_id: auth.case_id, status: CaseStatus.DRAFT },
      // a finished registration starts as ACTIVE_PRE_TRIAL at stage FILED
      data: {
        status: CaseStatus.ACTIVE_PRE_TRIAL,
        case_stage: CaseStage.FILED,
      },
    })

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "This case is already registered" },
        { status: 409 }
      )
    }

    await logActivity({
      userId: auth.actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      description: `Registered case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Case registered successfully",
      data: {
        public_id: id,
        reference_number: auth.reference_number,
      },
    })
  } catch (error) {
    console.error("SUBMIT CASE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}