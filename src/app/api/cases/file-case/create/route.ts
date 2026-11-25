import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { CaseStatus } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import {
  parseCaseDetails,
  nextReferenceNumber,
  isUniqueViolation,
} from "@/lib/helper/caseDetails"

const CASE_NUMBER_TAKEN = "A case with this case number already exists"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_CASE)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const actorId = BigInt(session.user.id)

    const parsed = await parseCaseDetails(await req.json())

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: parsed.status }
      )
    }

    const { data } = parsed

    let created: {
      case_id: bigint
      public_id: string
      reference_number: string
      case_number: string
    } | null = null

    for (let attempt = 0; attempt < 5 && !created; attempt++) {
      const reference_number = await nextReferenceNumber()

      try {
        created = await prisma.cases_tbl.create({
          data: {
            reference_number,
            case_number: data.case_number,
            cause_of_action: data.cause_of_action,
            date_filed: data.date_filed,
            court_id: data.court_id,
            division_id: data.division_id,
            case_code_id: data.case_code_id,
            cluster_id: data.cluster_id,
            region_id: data.region_id,
            station_id: data.station_id,
            related_case_id: data.related_case_id,
            status: CaseStatus.DRAFT,
            created_by_id: actorId,
          },
          select: {
            case_id: true,
            public_id: true,
            reference_number: true,
            case_number: true,
          },
        })
      } catch (error) {
        if (isUniqueViolation(error, "reference_number")) continue

        throw error
      }
    }

    if (!created) {
      return NextResponse.json(
        {
          success: false,
          message: "Could not generate a reference number, please try again",
        },
        { status: 503 }
      )
    }

    // LOG ACTIVITY
    await logActivity({
      userId: actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: created.case_id,
      description: `Started registration of case ${created.case_number} (reference ${created.reference_number})`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Case details saved",
      data: {
        public_id: created.public_id,
        reference_number: created.reference_number,
      },
    })
  } catch (error) {
    if (isUniqueViolation(error, "case_number")) {
      return NextResponse.json(
        { success: false, message: CASE_NUMBER_TAKEN, field: "case_number" },
        { status: 409 }
      )
    }

    console.error("CREATE CASE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
