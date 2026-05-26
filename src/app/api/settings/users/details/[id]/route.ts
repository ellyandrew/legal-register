import { getServerSession } from "next-auth"
import { NextResponse, NextRequest } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { safeJson } from "@/lib/json"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_USER)) {
      return NextResponse.json({ success: false , message: "Action declined" }, { status: 403 })
    }

    const { id } = await params

    if (!id || isNaN(Number(id))) {
      return NextResponse.json({ success: false, message: "Invalid user ID" }, { status: 400 })
    }

    const userId = BigInt(id)

    const user = await prisma.user_tbl.findUnique({
      where: { user_id: userId },

      include: {
        region: true,
        station: true,

        // roles
        user_roles: {
          include: {
            role: true,
          },
        },

        // CASES CREATED
        createdCases: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            case_id: true,
            case_number: true,
            reference_number: true,
            case_type: true,
            case_stage: true,
            status: true,
            createdAt: true,
          },
        },

        // CASES ASSIGNED
        assignedCases: {
          take: 10,
          orderBy: { updatedAt: "desc" },
          select: {
            case_id: true,
            case_number: true,
            case_stage: true,
            status: true,
            updatedAt: true,
          },
        },

        // EVENT LOGS (last activities)
        event_logs: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            action: true,
            description: true,
            entity: true,
            entity_id: true,
            createdAt: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 })
    }

    return NextResponse.json(
      safeJson({
        ...user,
      })
    )
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch user" },
      { status: 500 }
    )
  }
}