import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { CaseStatus } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"

import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { parseCaseDetails, isUniqueViolation } from "@/lib/helper/caseDetails"
import { removeStoredFile } from "@/lib/helper/fileStorage"

const CASE_NUMBER_TAKEN = "A case with this case number already exists"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: public_id } = await params

    const found = await prisma.cases_tbl.findUnique({
      where: { public_id },
      select: {
        public_id: true,
        reference_number: true,
        case_number: true,
        cause_of_action: true,
        date_filed: true,
        status: true,
        created_by_id: true,
        cluster_id: true,
        region_id: true,
        station_id: true,
        court_id: true,
        courts: {
          select: {
            court_id: true,
            court_name: true,
            court_type: true,
          },
        },
        related_case: {
          select: { reference_number: true },
        },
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

    // A draft belongs to the person who started it
    if (found.status === CaseStatus.DRAFT && found.created_by_id !== actorId) {
      return NextResponse.json(
        { success: false, message: "This draft belongs to another user" },
        { status: 403 }
      )
    }

    const { created_by_id, ...caseData } = found

    return NextResponse.json(
      safeJson({ success: true, data: caseData })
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

    const { id: public_id } = await params

    const existing = await prisma.cases_tbl.findUnique({
      where: { public_id },
      select: {
        case_id: true,
        status: true,
        created_by_id: true,
        reference_number: true,
      },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 }
      )
    }

    if (existing.created_by_id !== actorId) {
      return NextResponse.json(
        { success: false, message: "This draft belongs to another user" },
        { status: 403 }
      )
    }

    // Only drafts are edited here. Registered cases get their own edit page.
    if (existing.status !== CaseStatus.DRAFT) {
      return NextResponse.json(
        {
          success: false,
          message: "This case is already registered and cannot be edited here",
        },
        { status: 409 }
      )
    }

    const parsed = await parseCaseDetails(await req.json(), {
      selfCaseId: existing.case_id,
    })

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: parsed.status }
      )
    }

    const { data } = parsed

    // reference_number never changes
    await prisma.cases_tbl.update({
      where: { public_id },
      data: {
        case_number: data.case_number,
        cause_of_action: data.cause_of_action,
        date_filed: data.date_filed,
        court_id: data.court_id,
        cluster_id: data.cluster_id,
        region_id: data.region_id,
        station_id: data.station_id,
        related_case_id: data.related_case_id,
      },
    })

    // LOG ACTIVITY
    await logActivity({
      userId: actorId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE,
      description: `Updated details of draft case ${data.case_number}, reference ${existing.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Case details updated",
      data: {
        public_id,
        reference_number: existing.reference_number,
      },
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

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_CASE)) {
      return NextResponse.json({ error: "Action denied" }, { status: 403 })
    }

    const actorId = BigInt(session.user.id)
    const actor = await prisma.user_tbl.findFirst({
      where: { user_id: actorId, isActive: true },
      select: { user_id: true },
    })
    if (!actor) return NextResponse.json({ error: "User not found" }, { status: 404 })

    const { id: public_id } = await params
    const draft = await prisma.cases_tbl.findUnique({
      where: { public_id },
      select: {
        case_id: true,
        reference_number: true,
        case_number: true,
        status: true,
        created_by_id: true,
        attachments: { select: { fileUrl: true } },
      },
    })
    if (!draft) return NextResponse.json({ error: "Case not found" }, { status: 404 })
    if (draft.status !== CaseStatus.DRAFT) {
      return NextResponse.json({ error: "Only draft cases can be deleted." }, { status: 409 })
    }
    if (draft.created_by_id !== actorId) {
      return NextResponse.json({ error: "You can only delete a draft that you created." }, { status: 403 })
    }

    await prisma.$transaction(async tx => {
      await tx.cases_tbl.updateMany({ where: { related_case_id: draft.case_id }, data: { related_case_id: null } })
      await tx.case_activity_tbl.deleteMany({ where: { case_id: draft.case_id } })
      await tx.case_expense_tbl.deleteMany({ where: { case_id: draft.case_id } })
      await tx.caseAward.deleteMany({ where: { case_id: draft.case_id } })
      await tx.caseFinancial.deleteMany({ where: { case_id: draft.case_id } })
      await tx.hearing_tbl.deleteMany({ where: { case_id: draft.case_id } })
      await tx.attachment.deleteMany({ where: { case_id: draft.case_id } })
      await tx.party_tbl.deleteMany({ where: { case_id: draft.case_id } })
      const deleted = await tx.cases_tbl.deleteMany({
        where: { case_id: draft.case_id, status: CaseStatus.DRAFT, created_by_id: actorId },
      })
      if (deleted.count !== 1) throw new Error("DRAFT_OWNERSHIP_CHANGED")
    })

    await Promise.all(draft.attachments.map(file => removeStoredFile(file.fileUrl)))
    await logActivity({
      userId: actorId,
      action: EventAction.DELETE_CASE,
      entity: EntityType.CASE,
      entityId: draft.case_id,
      description: `Deleted draft case ${draft.case_number} (reference ${draft.reference_number})`,
      req,
    })

    return NextResponse.json({ success: true, message: "Draft case deleted." })
  } catch (error) {
    if (error instanceof Error && error.message === "DRAFT_OWNERSHIP_CHANGED") {
      return NextResponse.json({ error: "This case is no longer a draft that you created." }, { status: 409 })
    }
    console.error("DELETE DRAFT CASE ERROR:", error)
    return NextResponse.json({ error: "Failed to delete draft case" }, { status: 500 })
  }
}
