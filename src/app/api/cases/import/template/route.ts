import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import ExcelJS from "exceljs"
import { authOptions } from "@/lib/auth"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { prisma } from "@/lib/prisma" // adjust to your db client

const STATUSES = ["DRAFT","ACTIVE_PRE_TRIAL","ACTIVE_HEARING","ACTIVE_AWAITING_JUDGMENT","AWAITING_SETTLEMENT","SETTLED","JUDGMENT_WON","JUDGMENT_LOST","APPEAL_FILED","CLOSED"]
const STAGES = ["DRAFT","PENDING","EDIT","FILED","MENTION","HEARING","JUDGMENT","CLOSED"]
const MAX_ROWS = 1000

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.CREATE_CASE)) return NextResponse.json({ error: "Action declined" }, { status: 403 })

  const [regions, clusters, courts, registeredAdvocates] = await Promise.all([
    prisma.region_tbl.findMany({ orderBy: { region_name: "asc" }, include: { stations: { orderBy: { station_name: "asc" } } } }),
    prisma.cluster_tbl.findMany({ orderBy: { name: "asc" } }),
    prisma.court_tbl.findMany({ orderBy: [{ court_type: "asc" }, { court_name: "asc" }], select: { court_type: true, court_name: true, location: true } }),
    prisma.advocates_tbl.findMany({ where: { is_active: true }, orderBy: { full_name: "asc" }, select: { full_name: true, law_firm: true, email: true, phone: true, is_external: true } }),
  ])

  const wb = new ExcelJS.Workbook()
  const cases = wb.addWorksheet("Cases")
  const parties = wb.addWorksheet("Parties")
  const advocates = wb.addWorksheet("Advocates")
  const instructions = wb.addWorksheet("Instructions")
  const lists = wb.addWorksheet("Lists", { state: "hidden" })
  const stations = wb.addWorksheet("Stations", { state: "hidden" })

  const addSheet = (ws: ExcelJS.Worksheet, headers: string[], widths: number[]) => {
    ws.addRow(headers).font = { bold: true }
    widths.forEach((w, i) => (ws.getColumn(i + 1).width = w))
  }

  addSheet(cases, ["Our Ref. No.", "Court Case No.", "Year Filed", "Court Type", "Court Name", "Court Location", "Region", "KWS Station", "Cause of Action", "Current Case Status", "Case Stage", "Cluster", "Court Award Details", "Award Amount (KES)", "Award Date"],
    [16, 22, 12, 28, 20, 22, 20, 22, 42, 28, 18, 24, 38, 20, 16])
  addSheet(parties, ["Our Ref. No.", "Party Key", "Name", "ID Number", "Phone", "Party Type", "Party Side", "Party Level", "Is KWS", "Is Initiator"], [16, 18, 32, 20, 18, 18, 18, 18, 12, 15])
  addSheet(advocates, ["Our Ref. No.", "Party Key", "Advocate Name", "Manual Advocate Name (if Other)", "Law Firm", "Email", "Phone", "LSK Number", "Is External"], [16, 18, 34, 34, 28, 30, 18, 18, 14])

  // ---- Lists sheet: A = statuses, B = stages, C = clusters
  lists.getColumn(1).values = ["Status", ...STATUSES]
  lists.getColumn(2).values = ["Stage", ...STAGES]
  lists.getColumn(3).values = ["Cluster", ...clusters.map(c => c.name)]
  wb.definedNames.add(`Lists!$A$2:$A$${STATUSES.length + 1}`, "CaseStatuses")
  wb.definedNames.add(`Lists!$B$2:$B$${STAGES.length + 1}`, "CaseStages")
  wb.definedNames.add(`Lists!$C$2:$C$${Math.max(clusters.length, 1) + 1}`, "CaseClusters")
  const courtTypes = [...new Set(courts.map(c => c.court_type))]
  lists.getColumn(5).values = ["Court Type", ...courtTypes]
  lists.getColumn(6).values = ["Court Directory Type", ...courts.map(c => c.court_type)]
  lists.getColumn(7).values = ["Court Directory Name", ...courts.map(c => c.court_name)]
  lists.getColumn(8).values = ["Court Directory Location", ...courts.map(c => c.location ?? "")]
  lists.getColumn(9).values = ["Court Lookup Key", ...courts.map(c => `${c.court_type}|${c.court_name}`)]
  const courtNameStartCol = 11
  courtTypes.forEach((type, index) => {
    const column = lists.getColumn(courtNameStartCol + index)
    column.values = [type, ...courts.filter(c => c.court_type === type).map(c => c.court_name)]
  })
  const advocateListCol = courtNameStartCol + Math.max(courtTypes.length, 1) + 1
  const advocateListLetter = lists.getColumn(advocateListCol).letter
  lists.getColumn(advocateListCol).values = ["Registered Advocates", ...registeredAdvocates.map(a => a.full_name), "Other"]
  if (courtTypes.length) wb.definedNames.add(`Lists!$E$2:$E$${courtTypes.length + 1}`, "CourtTypes")
  courtTypes.forEach((type, index) => {
    const col = lists.getColumn(courtNameStartCol + index).letter
    const count = courts.filter(c => c.court_type === type).length
    wb.definedNames.add(`Lists!$${col}$2:$${col}$${count + 1}`, `CourtNames_${index + 1}`)
  })
  wb.definedNames.add(`Lists!$${advocateListLetter}$2:$${advocateListLetter}$${registeredAdvocates.length + 2}`, "RegisteredAdvocates")

  // ---- Stations sheet: row 1 = region names, each column = that region's stations
  regions.forEach((r, i) => {
    const col = stations.getColumn(i + 1)
    col.values = [r.region_name, ...r.stations.map(s => s.station_name)]
  })
  const lastRegionCol = stations.getColumn(Math.max(regions.length, 1)).letter
  if (regions.length) wb.definedNames.add(`Stations!$A$1:$${lastRegionCol}$1`, "Regions")
  regions.forEach((region, index) => {
    const col = stations.getColumn(index + 1).letter
    wb.definedNames.add(`Stations!$${col}$2:$${col}$${Math.max(region.stations.length + 1, 2)}`, `Stations_${index + 1}`)
  })

  // ---- Dropdowns (rows 2..MAX_ROWS)
  for (let r = 2; r <= MAX_ROWS; r++) {
    cases.getCell(`D${r}`).dataValidation = { type: "list", allowBlank: true, showErrorMessage: true, formulae: ["CourtTypes"] }
    cases.getCell(`E${r}`).dataValidation = { type: "list", allowBlank: true, showErrorMessage: true, formulae: [`INDIRECT("CourtNames_"&MATCH($D${r},CourtTypes,0))`] }
    cases.getCell(`F${r}`).value = courts.length
      ? { formula: `IFERROR(INDEX(Lists!$H$2:$H$${courts.length + 1},MATCH(D${r}&"|"&E${r},Lists!$I$2:$I$${courts.length + 1},0)),"")` }
      : ""
    advocates.getCell(`C${r}`).dataValidation = { type: "list", allowBlank: true, showErrorMessage: true, formulae: ["RegisteredAdvocates"] }
    cases.getCell(`G${r}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true,
      errorTitle: "Invalid region", error: "Pick a region from the list.",
      formulae: ["Regions"],
    }
    cases.getCell(`H${r}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true,
      errorTitle: "Invalid station", error: "Select a Region first, then pick a station from the list.",
      formulae: [`INDIRECT("Stations_"&MATCH($G${r},Regions,0))`],
    }
    cases.getCell(`J${r}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, error: "Pick a status from the list.",
      formulae: ["CaseStatuses"],
    }
    cases.getCell(`K${r}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, error: "Pick a stage from the list.",
      formulae: ["CaseStages"],
    }
    cases.getCell(`L${r}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, error: "Pick a cluster from the list.",
      formulae: ["CaseClusters"],
    }
  }

  // ---- Instructions (same content as before)
  instructions.columns = [{ width: 28 }, { width: 120 }]
  ;[
    ["Legal Register Case Import Template", "Instructions"],
    ["Cases sheet", "One row per case. Our Ref. No. must be unique (for example 114.1, 114.2). Do not include section headings as rows."],
    ["Year Filed", "Enter a four digit year or a full Excel date. A year-only value is stored as 1 January of that year."],
    ["Region / KWS Station", "Pick Region first, then KWS Station (the station list depends on the region). These are administrative KWS locations, separate from Court Location."],
    ["Court", "Choose Court Type first, then select a Court Name from that type. Court Location fills automatically. Leave all three blank if no court is assigned."],
    ["Status / Stage / Cluster", "Choose from the dropdown lists."],
    ["Parties sheet", "Add one row per party. Link each party with Our Ref. No. and a unique Party Key. Party Type and Party Side are required text values."],
    ["Advocates sheet", "Add one row per advocate-party relationship, linked by Our Ref. No. and Party Key. Select an active advocate in Advocate Name. To enter someone manually, choose Other and fill Manual Advocate Name and the detail columns."],
    ["Award", "Court Award Details can contain text. Award Amount and Award Date are optional. Use blank cells instead of N/A or None."],
    ["Import behavior", "The import creates new cases and related records only. Existing references or court case numbers are reported as duplicates and are not overwritten."],
  ].forEach(row => instructions.addRow(row))

  const buffer = await wb.xlsx.writeBuffer()
  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="legal-register-case-import-template.xlsx"',
      "Cache-Control": "no-store",
    },
  })
}
