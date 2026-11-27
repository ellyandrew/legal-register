import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"

import { authOptions } from "@/lib/auth"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { prisma } from "@/lib/prisma"

const ALLOWED_PERMISSIONS = [
  PERMISSIONS.VIEW_ADVOCATES,
  PERMISSIONS.CREATE_ADVOCATE,
  PERMISSIONS.UPDATE_ADVOCATE,
]

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions ?? [], ALLOWED_PERMISSIONS)) {
      return NextResponse.json({ message: "Action declined" }, { status: 403 })
    }

    const regions = await prisma.region_tbl.findMany({
      orderBy: { region_name: "asc" },
      select: { region_id: true, region_name: true },
    })

    return NextResponse.json({ success: true, data: regions })
  } catch (error) {
    console.error("ADVOCATE REGIONS ERROR:", error)
    return NextResponse.json(
      { success: false, message: "Failed to load regions" },
      { status: 500 },
    )
  }
}
