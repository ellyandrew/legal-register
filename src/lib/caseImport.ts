import { CaseStage, CaseStatus } from "@prisma/client"
import * as XLSX from "xlsx"
import { prisma } from "@/lib/prisma"
import { PARTY_LEVELS, PARTY_SIDES, PARTY_TYPES } from "@/lib/constants/party"

type Row = Record<string, unknown>
type CaseRow = {
  row: number; reference: string; caseNumber: string; filed: Date; courtName: string; courtLocation: string; courtType: string
  region: string; station: string; cause: string; status: CaseStatus; stage: CaseStage; cluster: string
  awardDetails: string; awardAmount: number | null; awardDate: Date | null
}
type PartyRow = { row: number; reference: string; key: string; name: string; idNumber: string; phone: string; type: string; side: string; level: string | null; isKws: boolean; isInitiator: boolean }
type AdvocateRow = { row: number; reference: string; partyKey: string; name: string; firm: string; email: string; phone: string; lsk: string; external: boolean }
export type ParsedImport = { cases: CaseRow[]; parties: PartyRow[]; advocates: AdvocateRow[]; errors: string[]; warnings: string[] }

const text = (value: unknown) => String(value ?? "").trim()
const truthy = (value: unknown) => value === true || value === 1 || (typeof value === "string" && ["1", "true", "yes", "y"].includes(value.trim().toLowerCase()))
function parseDate(value: unknown, yearOnly = false): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value
  if (typeof value === "number") {
    if (yearOnly && value >= 1000 && value <= 9999) return new Date(Date.UTC(value, 0, 1))
    const parts = XLSX.SSF.parse_date_code(value)
    if (parts) return new Date(Date.UTC(parts.y, parts.m - 1, parts.d))
  }
  const valueText = text(value)
  if (!valueText) return null
  if (yearOnly && /^\d{4}$/.test(valueText)) return new Date(Date.UTC(Number(valueText), 0, 1))
  const parsed = new Date(valueText)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}
function sheetRows(workbook: XLSX.WorkBook, name: string): { header: string[]; rows: Row[]; start: number } {
  const sheet = workbook.Sheets[name]
  if (!sheet) return { header: [], rows: [], start: 1 }
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true, blankrows: false })
  const header = (matrix[0] ?? []).map(value => text(value).toLowerCase())
  const rows = matrix.slice(1).map((values, index) => Object.fromEntries(header.map((key, column) => [key, values[column]])))
  return { header, rows, start: 2 }
}
const get = (row: Row, ...names: string[]) => {
  for (const name of names) if (Object.prototype.hasOwnProperty.call(row, name.toLowerCase())) return row[name.toLowerCase()]
  return ""
}

export async function parseCaseImport(file: File): Promise<ParsedImport> {
  const errors: string[] = [], warnings: string[] = []
  if (!file.name.toLowerCase().endsWith(".xlsx") && !file.name.toLowerCase().endsWith(".xls")) {
    return { cases: [], parties: [], advocates: [], errors: ["Upload an Excel workbook (.xlsx or .xls)."], warnings }
  }
  if (file.size > 10 * 1024 * 1024) return { cases: [], parties: [], advocates: [], errors: ["Workbook must be 10 MB or smaller."], warnings }
  let workbook: XLSX.WorkBook
  try { workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true }) }
  catch { return { cases: [], parties: [], advocates: [], errors: ["Could not read the Excel workbook. Please use the provided template."], warnings } }

  const caseSheet = sheetRows(workbook, "Cases")
  const requiredHeaders = ["our ref. no.", "court case no.", "region", "kws station", "current case status", "case stage", "cluster"]
  for (const header of requiredHeaders) if (!caseSheet.header.includes(header)) errors.push(`Cases sheet is missing the “${header}” column.`)
  if (!caseSheet.header.includes("year filed(date)") && !caseSheet.header.includes("year filed")) {
    errors.push("Cases sheet is missing the “Year Filed(Date)” column.")
  }
  const cases: CaseRow[] = []
  const references = new Set<string>(), caseNumbers = new Set<string>()
  for (let i = 0; i < caseSheet.rows.length; i++) {
    const row = caseSheet.rows[i], rowNo = caseSheet.start + i
    const reference = text(get(row, "our ref. no.", "our ref no", "reference number"))
    if (!reference) continue
    const caseNumber = text(get(row, "court case no.", "court case no", "case number"))
    const filedValue = get(row, "year filed(date)", "year filed", "date filed")
    const filed = parseDate(filedValue, true)
    const statusText = text(get(row, "current case status", "status")).toUpperCase().replaceAll(" ", "_")
    const stageText = text(get(row, "case stage", "stage")).toUpperCase().replaceAll(" ", "_")
    const status = (Object.values(CaseStatus) as string[]).includes(statusText) ? statusText as CaseStatus : null
    const stage = (Object.values(CaseStage) as string[]).includes(stageText) ? stageText as CaseStage : null
    if (!/^114\.\d+$/.test(reference)) errors.push(`Cases row ${rowNo}: Our Ref. No. must use the 114.n format.`)
    if (references.has(reference)) errors.push(`Cases row ${rowNo}: duplicate reference “${reference}” in this workbook.`)
    references.add(reference)
    if (!caseNumber) errors.push(`Cases row ${rowNo}: Court Case No. is required.`)
    if (caseNumber && caseNumbers.has(caseNumber)) errors.push(`Cases row ${rowNo}: duplicate court case number “${caseNumber}” in this workbook.`)
    caseNumbers.add(caseNumber)
    if (!filed) errors.push(`Cases row ${rowNo}: enter a valid filing year or date.`)
    if (!status) errors.push(`Cases row ${rowNo}: “${statusText || "(blank)"}” is not a valid case status.`)
    if (!stage) errors.push(`Cases row ${rowNo}: “${stageText || "(blank)"}” is not a valid case stage.`)
    const courtName = text(get(row, "court name")), courtLocation = text(get(row, "court location")), courtType = text(get(row, "court type"))
    if ([courtName, courtLocation, courtType].some(Boolean) && ![courtName, courtLocation, courtType].every(Boolean)) errors.push(`Cases row ${rowNo}: enter Court Name, Court Location and Court Type together, or leave all three blank.`)
    const rawAmount = text(get(row, "award amount (kes)", "award amount"))
    const awardAmount = rawAmount ? Number(rawAmount.replaceAll(",", "")) : null
    if (awardAmount !== null && (!Number.isFinite(awardAmount) || awardAmount < 0)) errors.push(`Cases row ${rowNo}: Award Amount must be a non-negative number.`)
    const awardDateRaw = get(row, "award date")
    const awardDate = awardDateRaw ? parseDate(awardDateRaw) : null
    if (awardDateRaw && !awardDate) errors.push(`Cases row ${rowNo}: Award Date is invalid.`)
    if (!filed || !status || !stage) continue
    cases.push({ row: rowNo, reference, caseNumber, filed, courtName, courtLocation, courtType,
      region: text(get(row, "region")), station: text(get(row, "kws station", "station")),
      cause: text(get(row, "cause of action")), status, stage, cluster: text(get(row, "cluster")),
      awardDetails: text(get(row, "court award details", "court award")), awardAmount, awardDate })
  }
  if (!cases.length) errors.push("Cases sheet has no importable case rows. Add data below the column headings.")

  const partySheet = sheetRows(workbook, "Parties"), parties: PartyRow[] = [], partyKeys = new Set<string>(), partyReferences = new Map<string, string>()
  for (let i = 0; i < partySheet.rows.length; i++) {
    const row = partySheet.rows[i], rowNo = partySheet.start + i
    const reference = text(get(row, "our ref. no."))
    const key = text(get(row, "party key")) || `P${String(rowNo - 1).padStart(3, "0")}`
    const name = text(get(row, "name"))
    if (!reference && !key && !name) continue
    if (!references.has(reference)) errors.push(`Parties row ${rowNo}: reference “${reference || "(blank)"}” is not in the Cases sheet.`)
    if (!key || partyKeys.has(key)) errors.push(`Parties row ${rowNo}: Party Key must be present and unique.`)
    partyKeys.add(key)
    partyReferences.set(key, reference)
    const type = text(get(row, "party type")).toUpperCase().replaceAll(" ", "_")
    const side = text(get(row, "party side")).toUpperCase().replaceAll(" ", "_")
    const level = text(get(row, "party level")) || null
    const isKwsValue = text(get(row, "is kws"))
    const isInitiatorValue = text(get(row, "is initiator"))
    const isKws = truthy(get(row, "is kws"))
    const isInitiator = truthy(get(row, "is initiator"))
    if ((!name && !isKws) || !type || !side || !level) {
      errors.push(`Parties row ${rowNo}: Name (unless Is KWS is Yes), Party Type, Party Side and Party Level are required.`)
    }
    if (!(PARTY_TYPES as readonly string[]).includes(type)) {
      errors.push(`Parties row ${rowNo}: “${type || "(blank)"}” is not a valid Party Type.`)
    }
    if (!(PARTY_SIDES as readonly string[]).includes(side)) {
      errors.push(`Parties row ${rowNo}: “${side || "(blank)"}” is not a valid Party Side.`)
    }
    if (level && !(PARTY_LEVELS as readonly string[]).includes(level)) {
      errors.push(`Parties row ${rowNo}: “${level}” is not a valid Party Level.`)
    }
    if (isKwsValue && !["yes", "no", "true", "false", "1", "0"].includes(isKwsValue.toLowerCase())) {
      errors.push(`Parties row ${rowNo}: Is KWS must be Yes or No.`)
    }
    if (isInitiatorValue && !["yes", "no", "true", "false", "1", "0"].includes(isInitiatorValue.toLowerCase())) {
      errors.push(`Parties row ${rowNo}: Is Initiator must be Yes or No.`)
    }
    parties.push({ row: rowNo, reference, key, name, idNumber: text(get(row, "id number")), phone: text(get(row, "phone")), type, side, level, isKws, isInitiator })
  }
  const advocateSheet = sheetRows(workbook, "Advocates"), advocates: AdvocateRow[] = []
  for (let i = 0; i < advocateSheet.rows.length; i++) {
    const row = advocateSheet.rows[i], rowNo = advocateSheet.start + i
    const reference = text(get(row, "our ref. no.")), partyKey = text(get(row, "party key"))
    const selectedName = text(get(row, "advocate name"))
    const name = selectedName.toLowerCase() === "other" ? text(get(row, "manual advocate name (if other)", "manual advocate name")) : selectedName
    if (!reference && !partyKey && !name) continue
    if (!partyKeys.has(partyKey)) errors.push(`Advocates row ${rowNo}: Party Key “${partyKey || "(blank)"}” is not in the Parties sheet.`)
    else if (partyReferences.get(partyKey) !== reference) errors.push(`Advocates row ${rowNo}: Our Ref. No. does not match the case linked to Party Key “${partyKey}”.`)
    if (!name) errors.push(`Advocates row ${rowNo}: select a registered advocate or choose Other and enter a Manual Advocate Name.`)
    const externalValue = text(get(row, "is external"))
    if (externalValue && !["yes", "no", "true", "false", "1", "0"].includes(externalValue.toLowerCase())) {
      errors.push(`Advocates row ${rowNo}: Is External must be Yes or No.`)
    }
    advocates.push({ row: rowNo, reference, partyKey, name, firm: text(get(row, "law firm")), email: text(get(row, "email")), phone: text(get(row, "phone")), lsk: text(get(row, "lsk number")), external: truthy(get(row, "is external")) })
  }
  if (parties.length === 0) warnings.push("No party rows found. Cases can be imported without parties.")
  return { cases, parties, advocates, errors, warnings }
}

export async function validateCaseImport(parsed: ParsedImport, userId: bigint, roles: string[]) {
  const errors = [...parsed.errors]
  const actor = await prisma.user_tbl.findUnique({ where: { user_id: userId }, select: { isActive: true, region_id: true, station_id: true } })
  if (!actor?.isActive) return { errors: ["Your user account is inactive or unavailable."], cases: [], parties: parsed.parties.length, advocates: parsed.advocates.length, warnings: parsed.warnings }
  const unrestricted = roles.some(role => ["SUPER_ADMIN", "HOD_LEGAL"].includes(role))
  const regionNames = [...new Set(parsed.cases.map(item => item.region).filter(Boolean))]
  const stationNames = [...new Set(parsed.cases.map(item => item.station).filter(Boolean))]
  const clusterNames = [...new Set(parsed.cases.map(item => item.cluster).filter(Boolean))]
  const regions = await prisma.region_tbl.findMany({ where: { region_name: { in: regionNames } }, select: { region_id: true, region_name: true } })
  const clusters = await prisma.cluster_tbl.findMany({ where: { OR: [{ name: { in: clusterNames } }, { code: { in: clusterNames } }] }, select: { cluster_id: true, name: true, code: true, is_active: true } })
  const cases = []
  for (const item of parsed.cases) {
    const region = regions.find(value => value.region_name.toLowerCase() === item.region.toLowerCase())
    if (!region) errors.push(`Cases row ${item.row}: region “${item.region || "(blank)"}” does not match a configured region.`)
    const station = region ? await prisma.station_tbl.findFirst({ where: { station_name: item.station, region_id: region.region_id }, select: { station_id: true, station_name: true, region_id: true } }) : null
    if (!station) errors.push(`Cases row ${item.row}: KWS Station “${item.station || "(blank)"}” was not found in region “${item.region}”.`)
    const isRegional = roles.includes("REGIONAL_LEGAL_OFFICER")
    const locationAllowed = unrestricted || (isRegional
      ? region?.region_id === actor.region_id
      : region?.region_id === actor.region_id && station?.station_id === actor.station_id)
    if (!locationAllowed) errors.push(`Cases row ${item.row}: your role can only import cases for your assigned location.`)
    const cluster = clusters.find(value => value.is_active && [value.name, value.code].some(name => name?.toLowerCase() === item.cluster.toLowerCase()))
    if (!cluster) errors.push(`Cases row ${item.row}: cluster “${item.cluster || "(blank)"}” is not an active configured cluster.`)
    const existing = await prisma.cases_tbl.findFirst({ where: { OR: [{ reference_number: item.reference }, { case_number: item.caseNumber }] }, select: { reference_number: true, case_number: true } })
    if (existing) errors.push(`Cases row ${item.row}: reference or court case number already exists (${existing.reference_number} / ${existing.case_number}).`)
    let courtId: number | null = null
    if (item.courtName) {
      const court = await prisma.court_tbl.findFirst({ where: { court_name: item.courtName, location: item.courtLocation, court_type: item.courtType }, select: { court_id: true } })
      if (!court) errors.push(`Cases row ${item.row}: court “${item.courtName}” (${item.courtLocation}, ${item.courtType}) is not configured.`)
      else courtId = court.court_id
    }
    if (region && station && cluster) cases.push({ ...item, regionId: region.region_id, stationId: station.station_id, clusterId: cluster.cluster_id, courtId })
  }
  return { errors: [...new Set(errors)], cases, parties: parsed.parties.length, advocates: parsed.advocates.length, warnings: parsed.warnings }
}
