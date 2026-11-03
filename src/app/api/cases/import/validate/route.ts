import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { parseCaseImport, validateCaseImport } from "@/lib/caseImport"
import { safeJson } from "@/lib/json"

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.CREATE_CASE)) return NextResponse.json({ error: "Action declined" }, { status: 403 })
  try {
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "Select an Excel workbook to validate." }, { status: 400 })
    const parsed = await parseCaseImport(file)
    const result = await validateCaseImport(parsed, BigInt(session.user.id), session.user.roles ?? [])
    return NextResponse.json(safeJson({ valid: result.errors.length === 0, errors: result.errors, warnings: result.warnings, counts: { cases: result.cases.length, parties: result.parties, advocates: result.advocates }, cases: result.cases.map(item => ({ row: item.row, reference: item.reference, caseNumber: item.caseNumber, filed: item.filed, region: item.region, station: item.station, cluster: item.cluster, status: item.status, stage: item.stage, court: item.courtName || "—" })) }))
  } catch (error) {
    console.error("CASE IMPORT VALIDATION ERROR", error)
    return NextResponse.json({ error: "Could not validate the workbook." }, { status: 500 })
  }
}
