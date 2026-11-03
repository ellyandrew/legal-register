// lib/helper/caseParties.ts
// Shared by the party and advocate APIs of the registration wizard

import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { CaseStatus, Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"
import { getCaseAccess } from "@/lib/helper/caseAccess"
import {
  KWS_NAME,
  PARTY_LEVELS,
  PARTY_SIDES,
  PARTY_TYPES,
} from "@/lib/constants/party"

export const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** "123" -> 123n, anything else -> null */
export const toBigInt = (value: unknown) => {
  const text = String(value ?? "")

  return /^\d+$/.test(text) ? BigInt(text) : null
}

// -----------------------------------
// ACCESS
// -----------------------------------

/** Logged in and allowed to register cases */
export async function requireCaseEditor() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id || !session?.user?.permissions?.length) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  const allowed =
    hasPermission(session.user.permissions, PERMISSIONS.CREATE_CASE) ||
    hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)

  if (!allowed) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      ),
    }
  }

  return { ok: true as const, actorId: BigInt(session.user.id) }
}

/**
 * Who may use the case: see getCaseAccess in caseAccess.ts.
 *   need "view"    - read parties, advocates and documents
 *   need "records" - add, edit and delete them (default)
 * A draft only works for the person who started it.
 */
export async function authorizeCase(
  publicId: string,
  need: "view" | "records" = "records"
) {
  const access = await getCaseAccess(publicId, need)

  if (!access.ok) return access

  return {
    ok: true as const,
    actorId: access.actorId,
    case_id: access.case_id,
    cluster_id: access.cluster_id as number | null,
    reference_number: access.reference_number,
    status: access.status,
    case_stage: access.case_stage,
  }
}

// -----------------------------------
// PARTY INPUT
// -----------------------------------

export type PartyInput = {
  party_level: string
  party_type: string
  party_side: string
  name: string
  id_number: string | null
  phone: string | null
  is_kws: boolean
}

type PartyParse =
  | { ok: true; data: PartyInput }
  | { ok: false; message: string; field?: string }

export function parsePartyBody(body: any): PartyParse {

  const is_kws = body?.is_kws === true
  const party_type = String(body?.party_type ?? "")
  const party_level = String(body?.party_level ?? "")
  const party_side = String(body?.party_side ?? "")

  if (!(PARTY_TYPES as readonly string[]).includes(party_type)) {
    return { ok: false, message: "Select a valid party type", field: "party_type" }
  }

  if (!PARTY_LEVELS.includes(party_level)) {
    return { ok: false, message: "Select a valid party level", field: "party_level" }
  }

  if (!(PARTY_SIDES as readonly string[]).includes(party_side)) {
    return { ok: false, message: "Select a valid party side", field: "party_side" }
  }

  // The KWS party needs no ID number or phone
  if (is_kws) {
    return {
      ok: true,
      data: {
        party_level,
        party_type,
        party_side,
        name: KWS_NAME,
        id_number: null,
        phone: null,
        is_kws: true,
      },
    }
  }

  const name = String(body?.name ?? "").trim()
  const id_number = String(body?.id_number ?? "").trim()
  const phone = String(body?.phone ?? "").trim()

  if (!name) {
    return { ok: false, message: "Party name is required", field: "name" }
  }

  if (!id_number) {
    return { ok: false, message: "ID number is required", field: "id_number" }
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    return { ok: false, message: "Invalid phone number", field: "phone" }
  }

  return {
    ok: true,
    data: {
      party_level,
      party_type,
      party_side,
      name,
      id_number,
      phone: phone || null,
      is_kws: false,
    },
  }
}

/**
 * Rules inside one case: KWS only once, the same person (ID number) only
 * once, and one party per type and level ("1st Defendant" only once).
 * Pass selfPartyId when editing so a party does not clash with itself.
 */
export async function findPartyConflict(
  case_id: bigint,
  data: PartyInput,
  selfPartyId?: bigint
): Promise<{ message: string; field?: string } | null> {

  const notSelf = selfPartyId ? { party_id: { not: selfPartyId } } : {}

  if (data.is_kws) {
    const kws = await prisma.party_tbl.findFirst({
      where: { case_id, is_kws: true, ...notSelf },
      select: { party_id: true },
    })

    if (kws) {
      return { message: `${KWS_NAME} is already a party in this case` }
    }
  }

  if (data.id_number) {
    const sameId = await prisma.party_tbl.findFirst({
      where: { case_id, id_number: data.id_number, ...notSelf },
      select: { party_id: true },
    })

    if (sameId) {
      return {
        message: "A party with this ID number is already in this case",
        field: "id_number",
      }
    }
  }

  const sameLevel = await prisma.party_tbl.findFirst({
    where: {
      case_id,
      party_type: data.party_type,
      party_level: data.party_level,
      ...notSelf,
    },
    select: { party_id: true },
  })

  if (sameLevel) {
    return {
      message: `There is already a ${data.party_level} ${formatText(data.party_type)} in this case`,
      field: "party_level",
    }
  }

  return null
}

// -----------------------------------
// REPEAT LITIGANTS
// -----------------------------------

export type RepeatInfo = {
  other_cases: number
  same_type_cases: number
  references: string[]
}

/**
 * For each ID number: in how many OTHER registered cases the same person
 * appears on the claimant side (or as the initiator), and how many of those
 * have the same case type (cluster). Computed on demand, never stored.
 */
export async function findRepeatLitigants(
  case_id: bigint,
  cluster_id: number | null,
  idNumbers: (string | null)[]
): Promise<Record<string, RepeatInfo>> {

  const ids = Array.from(new Set(idNumbers.filter((v): v is string => !!v)))

  if (ids.length === 0) return {}

  const rows = await prisma.party_tbl.findMany({
    where: {
      id_number: { in: ids },
      case_id: { not: case_id },
      OR: [{ is_initiator: true }, { party_side: "CLAIMANT_SIDE" }],
      case: { status: { not: CaseStatus.DRAFT } },
    },
    select: {
      id_number: true,
      case_id: true,
      case: {
        select: { reference_number: true, cluster_id: true },
      },
    },
  })

  // one entry per person per case
  const byId: Record<
    string,
    Map<bigint, { reference: string; cluster_id: number | null }>
  > = {}

  for (const row of rows) {
    if (!row.id_number) continue

    ;(byId[row.id_number] ??= new Map()).set(row.case_id, {
      reference: row.case.reference_number,
      cluster_id: row.case.cluster_id,
    })
  }

  const result: Record<string, RepeatInfo> = {}

  for (const [idNumber, cases] of Object.entries(byId)) {
    const list = Array.from(cases.values())

    result[idNumber] = {
      other_cases: list.length,
      same_type_cases:
        cluster_id === null
          ? 0
          : list.filter((c) => c.cluster_id === cluster_id).length,
      references: list.slice(0, 5).map((c) => c.reference),
    }
  }

  return result
}

// -----------------------------------
// SERIALIZE
// -----------------------------------

export const PARTY_INCLUDE = {
  advocates: {
    orderBy: { case_advocate_id: "asc" },
    include: {
      advocate: {
        select: {
          full_name: true,
          law_firm: true,
          email: true,
          phone: true,
          is_external: true,
        },
      },
    },
  },
} satisfies Prisma.party_tblInclude

type PartyRow = Prisma.party_tblGetPayload<{ include: typeof PARTY_INCLUDE }>

/** BigInt ids become strings so the response is plain JSON */
export function serializeParty(
  party: PartyRow,
  repeat: Record<string, RepeatInfo>
) {
  return {
    party_id: party.party_id.toString(),
    party_level: party.party_level,
    party_type: party.party_type,
    party_side: party.party_side,
    name: party.name,
    id_number: party.id_number,
    phone: party.phone,
    is_kws: party.is_kws,
    is_initiator: party.is_initiator,
    repeat_litigant: party.id_number ? repeat[party.id_number] ?? null : null,
    advocates: party.advocates.map((a) => ({
      case_advocate_id: a.case_advocate_id.toString(),
      // true = opposing advocate typed in by hand
      is_external: a.is_external,
      // KWS advocates read their details from advocates_tbl
      advocate_name: a.advocate?.full_name ?? a.advocate_name,
      law_firm: a.advocate?.law_firm ?? a.law_firm,
      email: a.advocate?.email ?? a.email,
      phone: a.advocate?.phone ?? a.phone,
      lsk_number: a.lsk_number,
      advocate_is_external: a.advocate?.is_external ?? null,
    })),
  }
}