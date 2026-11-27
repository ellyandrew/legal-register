import { Prisma } from "@prisma/client"
import { NextRequest, NextResponse } from "next/server"

import { toBigInt } from "@/lib/helper/caseParties"
import { authorizeCase } from "@/lib/helper/caseParties"
import { prisma } from "@/lib/prisma"

export async function getAdvocateOptions(request: NextRequest) {
  try {
    const casePublicId = request.nextUrl.searchParams
      .get("case_public_id")
      ?.trim()

    if (!casePublicId) {
      return NextResponse.json(
        { success: false, message: "Case is required to select an advocate" },
        { status: 400 },
      )
    }

    const { searchParams } = request.nextUrl
    const search = searchParams.get("search")?.trim() ?? ""
    const partyId = toBigInt(searchParams.get("party_id"))

    const auth = await authorizeCase(casePublicId)
    if (!auth.ok) return auth.response

    const caseRecord = await prisma.cases_tbl.findUnique({
      where: { case_id: auth.case_id },
      select: { region_id: true },
    })

    if (!caseRecord) {
      return NextResponse.json(
        { success: false, message: "Case not found" },
        { status: 404 },
      )
    }

    const where: Prisma.advocates_tblWhereInput = {
      is_active: true,
      is_external: false,
      advocateRegions: {
        some: { region_id: caseRecord.region_id },
      },
      ...(search ? { full_name: { contains: search } } : {}),
      ...(partyId
        ? { caseAdvocateTbls: { none: { party_id: partyId } } }
        : {}),
    }

    const advocates = await prisma.advocates_tbl.findMany({
      where,
      orderBy: { full_name: "asc" },
      take: 20,
      select: {
        public_id: true,
        full_name: true,
        law_firm: true,
        is_external: true,
      },
    })

    return NextResponse.json({ success: true, data: advocates })
  } catch (error) {
    console.error("FETCH ADVOCATE OPTIONS ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to fetch advocates" },
      { status: 500 },
    )
  }
}
