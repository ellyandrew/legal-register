import { NextResponse } from "next/server"
import type { CaseActivityStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { authorizeCase, toBigInt } from "@/lib/helper/caseParties"
import { parseActivityBody } from "@/lib/helper/caseTracking"

// app/api/cases/[id]/activities/[activityId]/route.ts
// [id] is the case public_id, [activityId] is case_activity_tbl.activity_id

type Ctx = { params: Promise<{ id: string; activityId: string }> }

const sameTime = (a: Date | null, b: Date | null) =>
  (a?.getTime() ?? null) === (b?.getTime() ?? null)

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { id, activityId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const activity_id = toBigInt(activityId)

    if (!activity_id) {
      return NextResponse.json(
        { success: false, message: "Invalid activity" },
        { status: 400 }
      )
    }

    // the activity must belong to this case
    const existing = await prisma.case_activity_tbl.findFirst({
      where: { activity_id, case_id: auth.case_id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Activity not found" },
        { status: 404 }
      )
    }

    const parsed = parseActivityBody(await req.json())

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: 400 }
      )
    }

    const { data } = parsed

    // What changed, for the activity log
    const changes: string[] = []

    if (existing.activity_title !== data.activity_title) {
      changes.push(`title from "${existing.activity_title}" to "${data.activity_title}"`)
    }

    if (existing.activity_type !== data.activity_type) {
      changes.push(`type from ${formatText(existing.activity_type)} to ${formatText(data.activity_type)}`)
    }

    if (existing.activity_status !== data.activity_status) {
      changes.push(`status from ${formatText(existing.activity_status)} to ${formatText(data.activity_status)}`)
    }

    if (!sameTime(existing.scheduled_at, data.scheduled_at)) {
      changes.push("scheduled date")
    }

    if (
      (existing.description ?? null) !== data.description ||
      (existing.location ?? null) !== data.location ||
      (existing.outcome ?? null) !== data.outcome ||
      (existing.remarks ?? null) !== data.remarks
    ) {
      changes.push("details")
    }

    if (changes.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    await prisma.case_activity_tbl.update({
      where: { activity_id },
      data: {
        ...data,
        activity_status: data.activity_status as CaseActivityStatus,
      },
    })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Updated activity "${data.activity_title}" on case ${auth.reference_number}: ${changes.join(", ")}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Activity updated",
    })
  } catch (error) {
    console.error("UPDATE ACTIVITY ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const { id, activityId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const activity_id = toBigInt(activityId)

    if (!activity_id) {
      return NextResponse.json(
        { success: false, message: "Invalid activity" },
        { status: 400 }
      )
    }

    const existing = await prisma.case_activity_tbl.findFirst({
      where: { activity_id, case_id: auth.case_id },
      select: { activity_title: true, activity_type: true },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Activity not found" },
        { status: 404 }
      )
    }

    await prisma.case_activity_tbl.delete({ where: { activity_id } })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.DELETE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Removed activity "${existing.activity_title}" (${formatText(existing.activity_type)}) from case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Activity deleted",
    })
  } catch (error) {
    console.error("DELETE ACTIVITY ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}