import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import ExcelJS from "exceljs"
import { authOptions } from "@/lib/auth"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { PARTY_LEVELS, PARTY_SIDES, PARTY_TYPES } from "@/lib/constants/party"
import { prisma } from "@/lib/prisma"

const STATUSES = [
  "DRAFT",
  "ACTIVE_PRE_TRIAL",
  "ACTIVE_HEARING",
  "ACTIVE_AWAITING_JUDGMENT",
  "AWAITING_SETTLEMENT",
  "SETTLED",
  "JUDGMENT_WON",
  "JUDGMENT_LOST",
  "APPEAL_FILED",
  "CLOSED",
]
const STAGES = ["DRAFT", "PENDING", "EDIT", "FILED", "MENTION", "HEARING", "JUDGMENT", "RULING", "CLOSED"]
const YES_NO = ["Yes", "No"]
const MAX_ROWS = 1000

export async function GET() {
  // Authentication and authorization
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.CREATE_CASE)) {
    return NextResponse.json({ error: "Action declined" }, { status: 403 })
  }

  // Lookup data
  const [regions, clusters, courts, registeredAdvocates] = await Promise.all([
    prisma.region_tbl.findMany({
      orderBy: { region_name: "asc" },
      include: { stations: { orderBy: { station_name: "asc" } } },
    }),
    prisma.cluster_tbl.findMany({ orderBy: { name: "asc" } }),
    prisma.court_tbl.findMany({
      orderBy: [{ court_type: "asc" }, { court_name: "asc" }],
      select: { court_type: true, court_name: true, location: true },
    }),
    prisma.advocates_tbl.findMany({
      where: { is_active: true },
      orderBy: { full_name: "asc" },
      select: {
        full_name: true,
        law_firm: true,
        email: true,
        phone: true,
        is_external: true,
      },
    }),
  ])

  // Workbook sheets
  const workbook = new ExcelJS.Workbook()
  workbook.calcProperties.fullCalcOnLoad = true
  const cases = workbook.addWorksheet("Cases")
  const parties = workbook.addWorksheet("Parties")
  const advocates = workbook.addWorksheet("Advocates")
  const instructions = workbook.addWorksheet("Instructions")
  const lists = workbook.addWorksheet("Lists", { state: "hidden" })
  const stations = workbook.addWorksheet("Stations", { state: "hidden" })

  const addSheet = (sheet: ExcelJS.Worksheet, headers: string[], widths: number[]) => {
    sheet.addRow(headers).font = { bold: true }
    widths.forEach((width, index) => {
      sheet.getColumn(index + 1).width = width
    })
  }

  addSheet(
    cases,
    [
      "Our Ref. No.",
      "Court Type",
      "Court Name",
      "Court Location",
      "Court Case No.",
      "Year Filed(Date)",
      "Region",
      "KWS Station",
      "Cause of Action",
      "Current Case Status",
      "Case Stage",
      "Cluster",
      "Court Award Details",
      "Award Amount (KES)",
      "Award Date",
    ],
    [16, 28, 20, 22, 22, 20, 20, 22, 42, 28, 18, 24, 38, 20, 16],
  )
  addSheet(
    parties,
    [
      "Our Ref. No.",
      "Party Key",
      "Name",
      "ID Number",
      "Phone",
      "Party Type",
      "Party Side",
      "Party Level",
      "Is KWS",
      "Is Initiator",
    ],
    [16, 18, 32, 20, 18, 22, 22, 18, 12, 15],
  )
  addSheet(
    advocates,
    [
      "Our Ref. No.",
      "Party Key",
      "Advocate Name",
      "Manual Advocate Name (if Other)",
      "Law Firm",
      "Email",
      "Phone",
      "LSK Number",
      "Is External",
    ],
    [16, 18, 34, 34, 28, 30, 18, 18, 14],
  )

  // Named lookup lists
  lists.getColumn(1).values = ["Status", ...STATUSES]
  lists.getColumn(2).values = ["Stage", ...STAGES]
  lists.getColumn(3).values = ["Cluster", ...clusters.map((cluster) => cluster.name)]
  lists.getColumn(4).values = ["Party Type", ...PARTY_TYPES]
  lists.getColumn(5).values = ["Party Side", ...PARTY_SIDES]
  lists.getColumn(6).values = ["Party Level", ...PARTY_LEVELS]
  lists.getColumn(7).values = ["Yes / No", ...YES_NO]
  workbook.definedNames.add(`Lists!$A$2:$A$${STATUSES.length + 1}`, "CaseStatuses")
  workbook.definedNames.add(`Lists!$B$2:$B$${STAGES.length + 1}`, "CaseStages")
  workbook.definedNames.add(`Lists!$C$2:$C$${Math.max(clusters.length, 1) + 1}`, "CaseClusters")
  workbook.definedNames.add(`Lists!$D$2:$D$${PARTY_TYPES.length + 1}`, "PartyTypes")
  workbook.definedNames.add(`Lists!$E$2:$E$${PARTY_SIDES.length + 1}`, "PartySides")
  workbook.definedNames.add(`Lists!$F$2:$F$${PARTY_LEVELS.length + 1}`, "PartyLevels")
  workbook.definedNames.add("Lists!$G$2:$G$3", "YesNo")

  // Court lookups and dependent court name lists
  const courtTypes = [...new Set(courts.map((court) => court.court_type))]
  lists.getColumn(9).values = ["Court Type", ...courtTypes]
  lists.getColumn(10).values = ["Court Directory Type", ...courts.map((court) => court.court_type)]
  lists.getColumn(11).values = ["Court Directory Name", ...courts.map((court) => court.court_name)]
  lists.getColumn(12).values = ["Court Directory Location", ...courts.map((court) => court.location ?? "")]
  lists.getColumn(13).values = [
    "Court Lookup Key",
    ...courts.map((court) => `${court.court_type}|${court.court_name}`),
  ]
  const courtNameStartCol = 15
  courtTypes.forEach((type, index) => {
    const column = lists.getColumn(courtNameStartCol + index)
    column.values = [type, ...courts.filter((court) => court.court_type === type).map((court) => court.court_name)]
  })
  const advocateListCol = courtNameStartCol + Math.max(courtTypes.length, 1) + 1
  const advocateListLetter = lists.getColumn(advocateListCol).letter
  lists.getColumn(advocateListCol).values = [
    "Registered Advocates",
    ...registeredAdvocates.map((advocate) => advocate.full_name),
    "Other",
  ]
  if (courtTypes.length) {
    workbook.definedNames.add(`Lists!$I$2:$I$${courtTypes.length + 1}`, "CourtTypes")
  }
  courtTypes.forEach((type, index) => {
    const column = lists.getColumn(courtNameStartCol + index).letter
    const count = courts.filter((court) => court.court_type === type).length
    workbook.definedNames.add(`Lists!$${column}$2:$${column}$${count + 1}`, `CourtNames_${index + 1}`)
  })
  workbook.definedNames.add(
    `Lists!$${advocateListLetter}$2:$${advocateListLetter}$${registeredAdvocates.length + 2}`,
    "RegisteredAdvocates",
  )

  // Region and station lists
  regions.forEach((region, index) => {
    const column = stations.getColumn(index + 1)
    column.values = [region.region_name, ...region.stations.map((station) => station.station_name)]
  })
  const lastRegionCol = stations.getColumn(Math.max(regions.length, 1)).letter
  if (regions.length) {
    workbook.definedNames.add(`Stations!$A$1:$${lastRegionCol}$1`, "Regions")
  }
  regions.forEach((region, index) => {
    const column = stations.getColumn(index + 1).letter
    workbook.definedNames.add(
      `Stations!$${column}$2:$${column}$${Math.max(region.stations.length + 1, 2)}`,
      `Stations_${index + 1}`,
    )
  })

  // Dropdowns and formulas
  const partyKeyLastRow = MAX_ROWS + 1
  workbook.definedNames.add(`Parties!$B$2:$B$${partyKeyLastRow}`, "PartyKeys")
  for (let row = 2; row <= partyKeyLastRow; row++) {
    cases.getCell(`B${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      formulae: ["CourtTypes"],
    }
    cases.getCell(`C${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      formulae: [`INDIRECT("CourtNames_"&MATCH($B${row},CourtTypes,0))`],
    }
    cases.getCell(`D${row}`).value = courts.length
      ? {
          formula: `IFERROR(INDEX(Lists!$L$2:$L$${courts.length + 1},MATCH(B${row}&"|"&C${row},Lists!$M$2:$M$${courts.length + 1},0)),"")`,
        }
      : ""
    cases.getCell(`G${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      errorTitle: "Invalid region",
      error: "Pick a region from the list.",
      formulae: ["Regions"],
    }
    cases.getCell(`H${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      errorTitle: "Invalid station",
      error: "Select a Region first, then pick a station from the list.",
      formulae: [`INDIRECT("Stations_"&MATCH($G${row},Regions,0))`],
    }
    cases.getCell(`J${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      error: "Pick a status from the list.",
      formulae: ["CaseStatuses"],
    }
    cases.getCell(`K${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      error: "Pick a stage from the list.",
      formulae: ["CaseStages"],
    }
    cases.getCell(`L${row}`).dataValidation = {
      type: "list",
      allowBlank: true,
      showErrorMessage: true,
      error: "Pick a cluster from the list.",
      formulae: ["CaseClusters"],
    }

    parties.getCell(`B${row}`).value = { formula: `IF(A${row}="","","P"&TEXT(ROW()-1,"000"))` }
    parties.getCell(`F${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["PartyTypes"],
    }
    parties.getCell(`G${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["PartySides"],
    }
    parties.getCell(`H${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["PartyLevels"],
    }
    parties.getCell(`I${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["YesNo"],
    }
    parties.getCell(`J${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["YesNo"],
    }

    advocates.getCell(`B${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["PartyKeys"],
    }
    advocates.getCell(`C${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["RegisteredAdvocates"],
    }
    advocates.getCell(`I${row}`).dataValidation = {
      type: "list", allowBlank: true, showErrorMessage: true, formulae: ["YesNo"],
    }
  }

  // Instructions
  instructions.columns = [{ width: 28 }, { width: 120 }]
  ;[
    ["Legal Register Case Import Template", "Instructions"],
    ["Cases sheet", "One row per case. Our Ref. No. must be unique (for example 114.1, 114.2)."],
    ["Year Filed(Date)", "Enter a four digit year or a full Excel date. A year-only value is stored as 1 January of that year."],
    ["Region / KWS Station", "Pick Region first, then KWS Station. The station list depends on the region."],
    ["Court", "Choose Court Type first, then Court Name. Court Location fills automatically."],
    ["Status / Stage / Cluster", "Choose from the dropdown lists."],
    ["Parties sheet", "Party Key is generated from the row number when Our Ref. No. is entered. Use the dropdown in Advocates to link an advocate to a party."],
    ["Party fields", "Choose Party Type, Party Side, Party Level, Is KWS and Is Initiator from their dropdowns. KWS parties may leave Name blank."],
    ["Advocates sheet", "Add one row per advocate-party relationship. Select a Party Key and active Advocate Name. Choose Other to enter an advocate manually."],
    ["Is External", "Choose Yes or No for manually entered advocates. Registered advocates use their saved external setting."],
    ["Award", "Court Award Details can contain text. Award Amount and Award Date are optional."],
    ["Import behavior", "The import creates new cases and related records only. Existing references or court case numbers are reported as duplicates."],
  ].forEach((row) => instructions.addRow(row))

  // Response
  const buffer = await workbook.xlsx.writeBuffer()
  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="legal-register-case-import-template.xlsx"',
      "Cache-Control": "no-store",
    },
  })
}
