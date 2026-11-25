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
  const court_type = req.nextUrl.searchParams.get("court_type")?.trim()
  if (!court_type) {
    return NextResponse.json([])
  }

  // Database operation
  const divisions = await prisma.court_divisions_tbl.findMany({
    where: { court_type },
    orderBy: { division_name: "asc" },
    select: { division_id: true, division_name: true },
  })

  // Response
  return NextResponse.json(divisions)
}
