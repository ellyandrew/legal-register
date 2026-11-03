import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { authorizeCase, toBigInt } from "@/lib/helper/caseParties"

export async function DELETE(
  req: Request,
  {
    params,
  }: { params: Promise<{ id: string; partyId: string; caseAdvocateId: string }> }
) {
  try {
    const { id, partyId, caseAdvocateId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const party_id = toBigInt(partyId)
    const case_advocate_id = toBigInt(caseAdvocateId)

    if (!party_id || !case_advocate_id) {
      return NextResponse.json(
        { success: false, message: "Invalid advocate" },
        { status: 400 }
      )
    }

    // the advocate must be on a party of this case
    const row = await prisma.case_advocate_tbl.findFirst({
      where: {
        case_advocate_id,
        party_id,
        case_party: { case_id: auth.case_id },
      },
      include: {
        advocate: { select: { full_name: true } },
        case_party: {
          select: { name: true, party_level: true, party_type: true },
        },
      },
    })

    if (!row) {
      return NextResponse.json(
        { success: false, message: "Advocate not found" },
        { status: 404 }
      )
    }

    await prisma.case_advocate_tbl.delete({
      where: { case_advocate_id },
    })

    const who = row.advocate?.full_name ?? row.advocate_name ?? "advocate"

    await logActivity({
      userId: auth.actorId,
      action: EventAction.DELETE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Removed ${who} from ${row.case_party.party_level} ${formatText(row.case_party.party_type)} ${row.case_party.name} in case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Advocate removed",
    })
  } catch (error) {
    console.error("REMOVE ADVOCATE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}