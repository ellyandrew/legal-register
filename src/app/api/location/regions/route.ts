import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {

    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = BigInt(session.user.id)

    // User access control
    const activeUser = await prisma.user_tbl.findFirst({
      where: {
        user_id: userId,
        isActive: true
      },
      include: {
        user_roles: {
          include: {
            role: true
          },
        },
      },
    })

    if (!activeUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const roles = activeUser.user_roles.map(ur => ur.role.name)

    const isHOD = roles.includes("HOD_LEGAL") || roles.includes("SUPER_ADMIN") || roles.includes("CASE_WORKFLOW_OFFICER") || roles.includes("CASE_RECORDS_OFFICER")
    const isRegionalOfficer = roles.includes("REGIONAL_LEGAL_OFFICER")
    const isLegalOfficer = roles.includes("LEGAL_OFFICER")
    const isClerk = roles.includes("LEGAL_CLERK")

    if ((isHOD || isRegionalOfficer || isLegalOfficer || isClerk) && (!activeUser.region_id || !activeUser.station_id)) {
      return NextResponse.json(
        { error: "User location not assigned" },
        { status: 403 }
      )
    }

    // Where
    const where: any = {}

    if (!isHOD && !isClerk) {
      if (isRegionalOfficer || isLegalOfficer) {
        where.region_id = activeUser.region_id!
      } else {
        return NextResponse.json(
          { error: "Forbidden" },
          { status: 403 }
        )
      }
    }

    const regions = await prisma.region_tbl.findMany({
      where,
      
      select: {
        region_id: true,
        region_name: true
      },
      orderBy: {
        region_id: "asc"
      }
    })

    return NextResponse.json(regions)

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { error: "Failed to load regions" },
      { status: 500 }
    )
  }
}