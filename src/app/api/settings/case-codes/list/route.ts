import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function GET(req: NextRequest) {
  try {
    // Authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || !session.user.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Authorization
    if (
      !hasPermission(
        session.user.permissions,
        PERMISSIONS.VIEW_CASE_CODES
      )
    ) {
      return NextResponse.json({ error: "Action declined" }, { status: 403 })
    }

    // Validation
    const divisionValue = req.nextUrl.searchParams.get("division_id")
    const division_id = divisionValue ? Number(divisionValue) : undefined
    if (
      divisionValue &&
      (!Number.isInteger(division_id) || Number(division_id) < 1)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid division" },
        { status: 400 }
      )
    }

    // Database operation
    const caseCodes = await prisma.case_codes_tbl.findMany({
      where: division_id ? { division_id } : undefined,
      orderBy: [{ division_id: "asc" }, { case_code: "asc" }],
      include: {
        division: {
          select: {
            division_id: true,
            division_name: true,
            court_type: true,
          },
        },
        _count: { select: { cases: true } },
      },
    })

    // Response
    return NextResponse.json({ success: true, data: caseCodes })
  } catch (error) {
    console.error("FETCH CASE CODES ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to fetch case codes" },
      { status: 500 }
    )
  }
}
