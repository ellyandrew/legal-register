import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { getCaseAccess } from "@/lib/helper/caseAccess"
import { parseCaseDetails, isUniqueViolation } from "@/lib/helper/caseDetails"

const CASE_NUMBER_TAKEN = "A case with this case number already exists"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: public_id } = await params

    const access = await getCaseAccess(public_id, "view")

    if (!access.ok) return access.response

    const found = await prisma.cases_tbl.findUnique({
      where: { public_id },
      select: {
        public_id: true,
        reference_number: true,
        case_number: true,
        cause_of_action: true,
        date_filed: true,
        status: true,
        case_stage: true,
        createdAt: true,

        cluster_id: true,
        region_id: true,
        station_id: true,
        court_id: true,
        division_id: true,
        case_code_id: true,

        cluster: { select: { cluster_id: true, name: true } },
        division: { select: { division_name: true } },
        case_code: {
          select: {
            case_code: true,
            description: true,
          },
        },
        region: { select: { region_name: true } },
        station: { select: { station_name: true } },
        courts: {
          select: {
            court_id: true,
            court_name: true,
            court_type: true,
            location: true,
          },
        },
        related_case: {
          select: { public_id: true, reference_number: true },
        },
        assignedTo: { select: { full_name: true } },
        createdBy: { select: { full_name: true } },

        _count: {
          select: {
            parties: true,
            attachments: true,
          },
        },
      },
    })

    if (!found) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      safeJson({
        success: true,
        data: {
          ...found,
          permissions: {
            canEditRecords: access.canEditRecords,
            canEditWorkflow: access.canEditWorkflow,
          },
        },
      })
    )
  } catch (error) {
    console.error("FETCH CASE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to fetch case" },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: public_id } = await params

    const access = await getCaseAccess(public_id, "records")

    if (!access.ok) return access.response

    const existing = await prisma.cases_tbl.findUnique({
      where: { public_id },
      select: {
        case_number: true,
        cause_of_action: true,
        date_filed: true,
        court_id: true,
        division_id: true,
        case_code_id: true,
        cluster_id: true,
        region_id: true,
        station_id: true,
        related_case_id: true,
      },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      )
    }

    const parsed = await parseCaseDetails(await req.json(), {
      selfCaseId: access.case_id,
    })

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: parsed.status }
      )
    }

    const { data } = parsed

    // What changed, for the activity log
    const day = (date: Date) => date.toISOString().slice(0, 10)

    const changes: string[] = []

    if (existing.case_number !== data.case_number) {
      changes.push(`case number from "${existing.case_number}" to "${data.case_number}"`)
    }

    if ((existing.cause_of_action ?? "") !== data.cause_of_action) {
      changes.push(`cause of action from "${existing.cause_of_action ?? ""}" to "${data.cause_of_action}"`)
    }

    if (day(existing.date_filed) !== day(data.date_filed)) {
      changes.push(`date filed from ${day(existing.date_filed)} to ${day(data.date_filed)}`)
    }

    if (existing.court_id !== data.court_id) changes.push("court")
    if (existing.division_id !== data.division_id) changes.push("court division")
    if (existing.case_code_id !== data.case_code_id) changes.push("case code")
    if (existing.cluster_id !== data.cluster_id) changes.push("case type")

    if (
      existing.region_id !== data.region_id ||
      existing.station_id !== data.station_id
    ) {
      changes.push("region or station")
    }

    if (existing.related_case_id !== data.related_case_id) {
      changes.push("related case")
    }

    if (changes.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
        data: { public_id, reference_number: access.reference_number },
      })
    }

    // reference_number never changes
    await prisma.cases_tbl.update({
      where: { public_id },
      data: {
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
      },
    })

    await logActivity({
      userId: access.actorId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE,
      description: `Updated ${access.is_draft ? "draft " : ""}case ${access.reference_number}: ${changes.join(", ")}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Case details updated",
      data: { public_id, reference_number: access.reference_number },
    })
  } catch (error) {
    if (isUniqueViolation(error, "case_number")) {
      return NextResponse.json(
        { success: false, message: CASE_NUMBER_TAKEN, field: "case_number" },
        { status: 409 }
      )
    }

    console.error("UPDATE CASE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
