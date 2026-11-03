import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { utils, write } from "xlsx"
import { authOptions } from "@/lib/auth"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.CREATE_CASE)) return NextResponse.json({ error: "Action declined" }, { status: 403 })

  const workbook = utils.book_new()
  const cases = utils.aoa_to_sheet([
    ["Our Ref. No.", "Court Case No.", "Year Filed", "Court Name", "Court Location", "Court Type", "Region", "KWS Station", "Cause of Action", "Current Case Status", "Case Stage", "Cluster", "Court Award Details", "Award Amount (KES)", "Award Date"],
  ])
  cases["!cols"] = [16, 22, 12, 28, 20, 22, 20, 22, 42, 28, 18, 24, 38, 20, 16].map(wch => ({ wch }))
  const parties = utils.aoa_to_sheet([
    ["Our Ref. No.", "Party Key", "Name", "ID Number", "Phone", "Party Type", "Party Side", "Party Level", "Is KWS", "Is Initiator"],
  ])
  parties["!cols"] = [16, 18, 32, 20, 18, 18, 18, 18, 12, 15].map(wch => ({ wch }))
  const advocates = utils.aoa_to_sheet([
    ["Our Ref. No.", "Party Key", "Advocate Name", "Law Firm", "Email", "Phone", "LSK Number", "Is External"],
  ])
  advocates["!cols"] = [16, 18, 30, 28, 30, 18, 18, 14].map(wch => ({ wch }))
  const instructions = utils.aoa_to_sheet([
    ["Legal Register Case Import Template", "Instructions"],
    ["Cases sheet", "One row per case. Our Ref. No. must be unique (for example 114.1, 114.2). Do not include section headings as rows."],
    ["Year Filed", "Enter a four digit year or a full Excel date. A year-only value is stored as 1 January of that year."],
    ["Region / KWS Station", "Use exact names already configured in the system. These are administrative KWS locations, separate from Court Location."],
    ["Court", "Court Name, Court Location and Court Type must identify an existing court. Leave all three blank if the case has no court assigned."],
    ["Status", "Use one of: DRAFT, ACTIVE_PRE_TRIAL, ACTIVE_HEARING, ACTIVE_AWAITING_JUDGMENT, AWAITING_SETTLEMENT, SETTLED, JUDGMENT_WON, JUDGMENT_LOST, APPEAL_FILED, CLOSED."],
    ["Stage", "Use one of: DRAFT, PENDING, EDIT, FILED, MENTION, HEARING, JUDGMENT, CLOSED."],
    ["Cluster", "Use the exact configured cluster name or code."],
    ["Parties sheet", "Add one row per party. Link each party with Our Ref. No. and a unique Party Key. Party Type and Party Side are required text values."],
    ["Advocates sheet", "Add one row per advocate-party relationship, linked by Our Ref. No. and Party Key. Either select an existing advocate by name or provide their details."],
    ["Award", "Court Award Details can contain text. Award Amount and Award Date are optional. Award amount is stored in the award details because no claimed amount is present in the source table. Use blank cells instead of N/A or None."],
    ["Import behavior", "The import creates new cases and related records only. Existing references or court case numbers are reported as duplicates and are not overwritten."],
  ])
  instructions["!cols"] = [{ wch: 28 }, { wch: 120 }]
  utils.book_append_sheet(workbook, cases, "Cases")
  utils.book_append_sheet(workbook, parties, "Parties")
  utils.book_append_sheet(workbook, advocates, "Advocates")
  utils.book_append_sheet(workbook, instructions, "Instructions")
  const file = write(workbook, { type: "buffer", bookType: "xlsx" })
  return new NextResponse(file, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="legal-register-case-import-template.xlsx"', "Cache-Control": "no-store" } })
}
