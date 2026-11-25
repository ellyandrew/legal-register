import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  // Authentication
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Validation
  const division_id = Number(req.nextUrl.searchParams.get("division_id"))
  if (!Number.isInteger(division_id) || division_id < 1) {
    return NextResponse.json([])
  }

  // Database operation
  const codes = await prisma.case_codes_tbl.findMany({
    where: { division_id },
    orderBy: { case_code: "asc" },
    select: { case_code_id: true, case_code: true, description: true },
  })

  // Response
  return NextResponse.json(codes)
}
