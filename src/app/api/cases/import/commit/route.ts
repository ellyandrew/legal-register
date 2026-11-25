import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { parseCaseImport, validateCaseImport } from "@/lib/caseImport"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { KWS_NAME } from "@/lib/constants/party"

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.CREATE_CASE)) return NextResponse.json({ error: "Action declined" }, { status: 403 })
  try {
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "Select the same validated workbook to import." }, { status: 400 })
    const parsed = await parseCaseImport(file)
    const validation = await validateCaseImport(parsed, BigInt(session.user.id), session.user.roles ?? [])
    if (validation.errors.length) return NextResponse.json({ error: "The workbook has validation errors. Correct them and validate again.", errors: validation.errors }, { status: 422 })

    const imported = await prisma.$transaction(async tx => {
      const caseIds = new Map<string, bigint>()
      for (const item of validation.cases) {
        const created = await tx.cases_tbl.create({ data: {
          reference_number: item.reference, case_number: item.caseNumber, date_filed: item.filed,
          case_stage: item.stage, status: item.status, cause_of_action: item.cause || null,
          region_id: item.regionId, station_id: item.stationId, cluster_id: item.clusterId,
          court_id: item.courtId,
          created_by_id: BigInt(session.user.id),
        }, select: { case_id: true, reference_number: true } })
        caseIds.set(created.reference_number, created.case_id)
        const awardText = [item.awardDetails, item.awardAmount !== null ? `Award amount: KES ${item.awardAmount.toLocaleString("en-KE")}` : ""].filter(Boolean).join("\n")
        if (awardText || item.awardDate) await tx.caseAward.create({ data: { case_id: created.case_id, details: awardText || "Court award", awardedAt: item.awardDate } })
      }
      const partyIds = new Map<string, bigint>()
      for (const party of parsed.parties) {
        const caseId = caseIds.get(party.reference)
        if (!caseId) throw new Error(`Party ${party.key} references an unavailable imported case.`)
        const created = await tx.party_tbl.create({ data: {
          case_id: caseId,
          name: party.isKws ? KWS_NAME : party.name,
          id_number: party.idNumber || "",
          phone: party.phone || null,
          party_type: party.type, party_side: party.side,
          party_level: party.level, is_kws: party.isKws, is_initiator: party.isInitiator,
        }, select: { party_id: true } })
        partyIds.set(party.key, created.party_id)
      }
      for (const advocate of parsed.advocates) {
        const partyId = partyIds.get(advocate.partyKey)
        if (!partyId) throw new Error(`Advocate ${advocate.name} references an unavailable party.`)
        const registeredAdvocate = await tx.advocates_tbl.findFirst({
          where: { full_name: advocate.name, ...(advocate.firm ? { law_firm: advocate.firm } : {}) },
          select: { advocate_id: true, is_external: true },
        })
        await tx.case_advocate_tbl.create({ data: {
          party_id: partyId, advocate_id: registeredAdvocate?.advocate_id ?? null,
          advocate_name: registeredAdvocate ? null : advocate.name, law_firm: registeredAdvocate ? null : advocate.firm || null,
          email: registeredAdvocate ? null : advocate.email || null, phone: registeredAdvocate ? null : advocate.phone || null,
          lsk_number: registeredAdvocate ? null : advocate.lsk || null,
          is_external: registeredAdvocate?.is_external ?? advocate.external,
        } })
      }
      return [...caseIds.entries()]
    })

    for (const [, id] of imported) await logActivity({
      userId: BigInt(session.user.id), action: EventAction.IMPORT, entity: EntityType.CASE,
      entityId: id, description: "Imported case from spreadsheet", req: request,
    })
    return NextResponse.json({ success: true, imported: { cases: imported.length, parties: parsed.parties.length, advocates: parsed.advocates.length } })
  } catch (error) {
    console.error("CASE IMPORT COMMIT ERROR", error)
    return NextResponse.json({ error: "Import failed. No cases were imported." }, { status: 500 })
  }
}
