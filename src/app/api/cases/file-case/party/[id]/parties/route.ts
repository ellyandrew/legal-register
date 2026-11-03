import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { isUniqueViolation } from "@/lib/helper/caseDetails"
import {
  authorizeCase,
  findPartyConflict,
  findRepeatLitigants,
  parsePartyBody,
  serializeParty,
  PARTY_INCLUDE,
} from "@/lib/helper/caseParties"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id, "view")

    if (!auth.ok) return auth.response

    const parties = await prisma.party_tbl.findMany({
      where: { case_id: auth.case_id },
      orderBy: { party_id: "asc" },
      include: PARTY_INCLUDE,
    })

    const repeat = await findRepeatLitigants(
      auth.case_id,
      auth.cluster_id,
      parties.map((p) => p.id_number)
    )

    return NextResponse.json({
      success: true,
      data: parties.map((p) => serializeParty(p, repeat)),
    })
  } catch (error) {
    console.error("FETCH PARTIES ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to fetch parties" },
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

    const parsed = parsePartyBody(await req.json())

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: 400 }
      )
    }

    const { data } = parsed

    const conflict = await findPartyConflict(auth.case_id, data)

    if (conflict) {
      return NextResponse.json(
        { success: false, message: conflict.message, field: conflict.field },
        { status: 409 }
      )
    }

    // The first party added to a case is the initiator
    const created = await prisma.$transaction(async (tx) => {
      const existing = await tx.party_tbl.count({
        where: { case_id: auth.case_id },
      })

      return tx.party_tbl.create({
        data: {
          case_id: auth.case_id,
          ...data,
          is_initiator: existing === 0,
        },
      })
    })

    // Has this person sued before? Shown as a warning, never blocks.
    const repeat = await findRepeatLitigants(
      auth.case_id,
      auth.cluster_id,
      [created.id_number]
    )

    await logActivity({
      userId: auth.actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Added ${created.party_level} ${formatText(created.party_type)} ${created.name} to case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Party added",
      data: {
        repeat_litigant: created.id_number
          ? repeat[created.id_number] ?? null
          : null,
      },
    })
  } catch (error) {
    // two requests added the same type and level at the same moment
    if (isUniqueViolation(error, "party_level")) {
      return NextResponse.json(
        {
          success: false,
          message: "That party type and level already exists in this case",
          field: "party_level",
        },
        { status: 409 }
      )
    }

    console.error("CREATE PARTY ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}