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
  toBigInt,
} from "@/lib/helper/caseParties"

type Ctx = { params: Promise<{ id: string; partyId: string }> }

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { id, partyId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const party_id = toBigInt(partyId)

    if (!party_id) {
      return NextResponse.json(
        { success: false, message: "Invalid party" },
        { status: 400 }
      )
    }

    // the party must belong to this case
    const existing = await prisma.party_tbl.findFirst({
      where: { party_id, case_id: auth.case_id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Party not found" },
        { status: 404 }
      )
    }

    // a KWS party stays a KWS party
    const parsed = parsePartyBody({
      ...(await req.json()),
      is_kws: existing.is_kws,
    })

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: 400 }
      )
    }

    const { data } = parsed

    const conflict = await findPartyConflict(auth.case_id, data, party_id)

    if (conflict) {
      return NextResponse.json(
        { success: false, message: conflict.message, field: conflict.field },
        { status: 409 }
      )
    }

    // is_initiator is not editable
    await prisma.party_tbl.update({
      where: { party_id },
      data,
    })

    const repeat = await findRepeatLitigants(
      auth.case_id,
      auth.cluster_id,
      [data.id_number]
    )

    await logActivity({
      userId: auth.actorId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Updated party ${data.name} (${data.party_level} ${formatText(data.party_type)}) in case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Party updated",
      data: {
        repeat_litigant: data.id_number
          ? repeat[data.id_number] ?? null
          : null,
      },
    })
  } catch (error) {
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

    console.error("UPDATE PARTY ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const { id, partyId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const party_id = toBigInt(partyId)

    if (!party_id) {
      return NextResponse.json(
        { success: false, message: "Invalid party" },
        { status: 400 }
      )
    }

    const existing = await prisma.party_tbl.findFirst({
      where: { party_id, case_id: auth.case_id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Party not found" },
        { status: 404 }
      )
    }

    // The party's advocates are removed with it (onDelete: Cascade).
    // If the initiator is deleted, the next party by creation order takes over.
    await prisma.$transaction(async (tx) => {
      await tx.party_tbl.delete({ where: { party_id } })

      if (existing.is_initiator) {
        const next = await tx.party_tbl.findFirst({
          where: { case_id: auth.case_id },
          orderBy: { party_id: "asc" },
          select: { party_id: true },
        })

        if (next) {
          await tx.party_tbl.update({
            where: { party_id: next.party_id },
            data: { is_initiator: true },
          })
        }
      }
    })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.DELETE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Removed ${existing.party_level} ${formatText(existing.party_type)} ${existing.name} from case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Party deleted",
    })
  } catch (error) {
    console.error("DELETE PARTY ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}