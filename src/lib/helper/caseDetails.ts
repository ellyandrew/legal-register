import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"

// 114 is constant, the number after the dot is a running number
export const REFERENCE_PREFIX = "114"

export type CaseDetailsInput = {
  case_number: string
  cause_of_action: string
  date_filed: Date
  court_id: number | null
  division_id: number
  case_code_id: number
  cluster_id: number
  region_id: number
  station_id: number
  related_case_id: bigint | null
}

type ParseResult =
  | { ok: true; data: CaseDetailsInput }
  | { ok: false; status: number; message: string; field?: string }

const fail = (message: string, field?: string): ParseResult => ({
  ok: false,
  status: 400,
  message,
  field,
})

const toId = (value: unknown) => {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

// Validate payload and case cannot be related to itself
export async function parseCaseDetails(
  body: any,
  opts: { selfCaseId?: bigint } = {}
): Promise<ParseResult> {

  const case_number = String(body?.case_number ?? "").trim()
  const cause_of_action = String(body?.cause_of_action ?? "").trim()
  const date_raw = String(body?.date_filed ?? "").trim()
  const related_reference = String(body?.related_case_reference ?? "").trim()

  if (!case_number) {
    return fail("Case number is required", "case_number")
  }

  if (!cause_of_action) {
    return fail("Cause of action is required", "cause_of_action")
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date_raw)) {
    return fail("Date filed is required", "date_filed")
  }

  const date_filed = new Date(`${date_raw}T00:00:00.000Z`)

  if (isNaN(date_filed.getTime())) {
    return fail("Invalid date filed", "date_filed")
  }

  const cluster_id = toId(body?.cluster_id)

  if (!cluster_id) {
    return fail("Case type is required", "cluster_id")
  }

  const region_id = toId(body?.region_id)
  const station_id = toId(body?.station_id)

  if (!region_id || !station_id) {
    return fail("Region and station are required", "station_id")
  }

  const division_id = toId(body?.division_id)
  const case_code_id = toId(body?.case_code_id)
  if (!division_id) return fail("Court division is required", "division_id")
  if (!case_code_id) return fail("Case code is required", "case_code_id")

  // court is optional
  let court_id: number | null = null

  if (
    body?.court_id !== null &&
    body?.court_id !== undefined &&
    body?.court_id !== ""
  ) {
    court_id = toId(body.court_id)

    if (!court_id) {
      return fail("Invalid court", "court_id")
    }
  }

  const [cluster, station, court, division, caseCode, related] = await Promise.all([
    prisma.cluster_tbl.findFirst({
      where: { cluster_id, is_active: true },
      select: { cluster_id: true },
    }),

    prisma.station_tbl.findFirst({
      where: { station_id, region_id },
      select: { station_id: true },
    }),

    court_id
      ? prisma.court_tbl.findUnique({
          where: { court_id },
          select: { court_id: true, court_type: true },
        })
      : Promise.resolve(true),

    prisma.court_divisions_tbl.findUnique({
      where: { division_id },
      select: { division_id: true, court_type: true },
    }),

    prisma.case_codes_tbl.findUnique({
      where: { case_code_id },
      select: { case_code_id: true, division_id: true, court_type: true },
    }),

    related_reference
      ? prisma.cases_tbl.findUnique({
          where: { reference_number: related_reference },
          select: { case_id: true },
        })
      : Promise.resolve(null),
  ])

  if (!cluster) {
    return fail("Selected case type is not available", "cluster_id")
  }

  if (!station) {
    return fail("Station does not belong to the selected region", "station_id")
  }

  if (!court) {
    return fail("Selected court was not found", "court_id")
  }

  if (!division) return fail("Selected court division was not found", "division_id")
  if (court_id && typeof court === "object" && court.court_type !== division.court_type) {
    return fail("Selected division does not match the court level", "division_id")
  }
  if (!caseCode || caseCode.division_id !== division_id) {
    return fail("Selected case code does not belong to this division", "case_code_id")
  }
  if (caseCode.court_type !== division.court_type) {
    return fail("Selected case code does not match the court division", "case_code_id")
  }

  let related_case_id: bigint | null = null

  if (related_reference) {
    if (!related) {
      return fail(
        "No case found with that reference number",
        "related_case_reference"
      )
    }

    if (
      opts.selfCaseId !== undefined &&
      related.case_id === opts.selfCaseId
    ) {
      return fail(
        "A case cannot be related to itself",
        "related_case_reference"
      )
    }

    related_case_id = related.case_id
  }

  return {
    ok: true,
    data: {
      case_number,
      cause_of_action,
      date_filed,
      court_id,
      division_id,
      case_code_id,
      cluster_id,
      region_id,
      station_id,
      related_case_id,
    },
  }
}

// Raw MySQL check to avoid duplicate R-No
export async function nextReferenceNumber() {
  const rows = await prisma.$queryRaw<{ max_seq: bigint | number | null }[]>`
    SELECT MAX(CAST(SUBSTRING_INDEX(reference_number, '.', -1) AS UNSIGNED)) AS max_seq
    FROM cases_tbl
    WHERE reference_number LIKE ${REFERENCE_PREFIX + ".%"}
  `

  const max = Number(rows[0]?.max_seq ?? 0)

  return `${REFERENCE_PREFIX}.${max + 1}`
}

// True when Prisma rejected a write because a unique column already has the value */
export function isUniqueViolation(error: unknown, field: string) {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== "P2002"
  ) {
    return false
  }

  // MySQL gives the index name (cases_tbl_case_number_key),
  // PostgreSQL gives the column list
  return String(error.meta?.target ?? "").includes(field)
}
