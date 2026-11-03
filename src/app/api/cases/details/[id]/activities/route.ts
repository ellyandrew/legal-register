import { NextResponse } from "next/server"
import type { CaseActivityStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { authorizeCase } from "@/lib/helper/caseParties"
import {
  parseActivityBody,
  serializeActivity,
  userNameMap,
} from "@/lib/helper/caseTracking"
import {
  ACTIVITY_STATUSES,
  ACTIVITY_TYPES,
} from "@/lib/constants/caseTracking"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id, "view")

    if (!auth.ok) return auth.response

    const { searchParams } = new URL(req.url)

    const status = searchParams.get("status") ?? ""
    const type = searchParams.get("activity_type") ?? ""

    // MySQL sorts empty dates first when ascending, so with "desc" the
    // activities without a date come last
    const activities = await prisma.case_activity_tbl.findMany({
      where: {
        case_id: auth.case_id,
        ...(ACTIVITY_STATUSES.includes(status) && {
          activity_status: status as CaseActivityStatus,
        }),
        ...(ACTIVITY_TYPES.includes(type) && { activity_type: type }),
      },
      orderBy: [{ scheduled_at: "desc" }, { created_at: "desc" }],
      take: 500,
    })

    const names = await userNameMap(activities.map((a) => a.created_by))

    return NextResponse.json({
      success: true,
      data: activities.map((a) => serializeActivity(a, names)),
    })
  } catch (error) {
    console.error("FETCH ACTIVITIES ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to fetch activities" },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const parsed = parseActivityBody(await req.json())

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: 400 }
      )
    }

    const { data } = parsed

    await prisma.case_activity_tbl.create({
      data: {
        ...data,
        activity_status: data.activity_status as CaseActivityStatus,
        case_id: auth.case_id,
        created_by: auth.actorId,
      },
    })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Added activity "${data.activity_title}" (${formatText(data.activity_type)}, ${formatText(data.activity_status)}) to case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Activity added",
    })
  } catch (error) {
    console.error("CREATE ACTIVITY ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}