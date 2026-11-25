import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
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
        PERMISSIONS.VIEW_DIVISIONS
      )
    ) {
      return NextResponse.json({ error: "Action declined" }, { status: 403 })
    }

    // Filters and pagination
    const search = req.nextUrl.searchParams.get("search")?.trim() || ""
    const court_type = req.nextUrl.searchParams.get("court_type")?.trim() || ""
    const page = Math.max(
      1,
      Number(req.nextUrl.searchParams.get("page")) || 1
    )
    const limit = Math.min(
      100,
      Math.max(1, Number(req.nextUrl.searchParams.get("limit")) || 10)
    )
    const skip = (page - 1) * limit

    const where: Prisma.court_divisions_tblWhereInput = {}
    if (court_type) {
      where.court_type = court_type
    }
    if (search) {
      where.division_name = { contains: search }
    }

    // Database operations
    const [divisions, total] = await Promise.all([
      prisma.court_divisions_tbl.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ court_type: "asc" }, { division_name: "asc" }],
        include: {
          _count: {
            select: {
              cases: true,
              case_codes: true,
            },
          },
        },
      }),
      prisma.court_divisions_tbl.count({ where }),
    ])

    // Response
    return NextResponse.json({
      success: true,
      data: divisions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("FETCH DIVISIONS ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to fetch divisions" },
      { status: 500 }
    )
  }
}
