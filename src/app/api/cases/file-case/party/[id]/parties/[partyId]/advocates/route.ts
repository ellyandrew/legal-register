import { NextResponse } from "next/server"
import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { isUniqueViolation } from "@/lib/helper/caseDetails"
import {
  authorizeCase,
  toBigInt,
  EMAIL_REGEX,
  PHONE_REGEX,
} from "@/lib/helper/caseParties"

const fail = (message: string, status = 400, field?: string) =>
  NextResponse.json({ success: false, message, field }, { status })

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; partyId: string }> }
) {
  try {
    const { id, partyId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const party_id = toBigInt(partyId)

    if (!party_id) return fail("Invalid party")

    // the party must belong to this case
    const party = await prisma.party_tbl.findFirst({
      where: { party_id, case_id: auth.case_id },
      select: { name: true, party_level: true, party_type: true },
    })

    if (!party) return fail("Party not found", 404)

    const caseRecord = await prisma.cases_tbl.findUnique({
      where: { case_id: auth.case_id },
      select: { region_id: true },
    })

    if (!caseRecord) return fail("Case not found", 404)

    const body = await req.json()

    let data: Prisma.case_advocate_tblUncheckedCreateInput
    let who: string

    if (body?.source === "KWS") {

      const advocate = await prisma.advocates_tbl.findUnique({
        where: { public_id: String(body?.advocate_public_id ?? "") },
        select: {
          advocate_id: true,
          full_name: true,
          is_active: true,
          is_external: true,
          advocateRegions: { select: { region_id: true } },
        },
      })

      if (
        !advocate ||
        !advocate.is_active ||
        advocate.is_external ||
        !advocate.advocateRegions.some(
          ({ region_id }) => region_id === caseRecord.region_id,
        )
      ) {
        return fail(
          "Select an active internal advocate assigned to this case region",
          400,
          "advocate",
        )
      }

      const duplicate = await prisma.case_advocate_tbl.findFirst({
        where: { party_id, advocate_id: advocate.advocate_id },
        select: { case_advocate_id: true },
      })

      if (duplicate) {
        return fail("This advocate already represents this party", 409, "advocate")
      }

      // details live in advocates_tbl, nothing is copied
      data = {
        party_id,
        advocate_id: advocate.advocate_id,
        is_external: false,
      }

      who = `${advocate.full_name} (KWS advocate)`

    } else if (body?.source === "OPPOSING") {

      const advocate_name = String(body?.advocate_name ?? "").trim()
      const law_firm = String(body?.law_firm ?? "").trim()
      const email = String(body?.email ?? "").trim().toLowerCase()
      const phone = String(body?.phone ?? "").trim()
      const lsk_number = String(body?.lsk_number ?? "").trim()

      if (!advocate_name) {
        return fail("Advocate name is required", 400, "advocate_name")
      }

      if (!law_firm) {
        return fail("Law firm is required", 400, "law_firm")
      }

      if (email && !EMAIL_REGEX.test(email)) {
        return fail("Invalid email address", 400, "email")
      }

      if (phone && !PHONE_REGEX.test(phone)) {
        return fail("Invalid phone number", 400, "phone")
      }

      // same typed-in advocate (by email) on the same party
      if (email) {
        const duplicate = await prisma.case_advocate_tbl.findFirst({
          where: { party_id, advocate_id: null, email },
          select: { case_advocate_id: true },
        })

        if (duplicate) {
          return fail("An advocate with this email is already on this party", 409, "email")
        }
      }

      data = {
        party_id,
        advocate_id: null,
        is_external: true,
        advocate_name,
        law_firm,
        email: email || null,
        phone: phone || null,
        lsk_number: lsk_number || null,
      }

      who = `${advocate_name} (opposing advocate)`

    } else {
      return fail("Choose KWS advocate or opposing advocate")
    }

    await prisma.case_advocate_tbl.create({ data })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Assigned ${who} to ${party.party_level} ${formatText(party.party_type)} ${party.name} in case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Advocate assigned",
    })
  } catch (error) {
    // two requests added the same KWS advocate at the same moment
    if (isUniqueViolation(error, "advocate_id")) {
      return fail("This advocate already represents this party", 409, "advocate")
    }

    console.error("ASSIGN ADVOCATE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
