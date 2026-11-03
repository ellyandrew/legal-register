import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CaseStage } from "@prisma/client"
import { EventAction, EntityType } from "@/lib/constants/activity"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { safeJson } from "@/lib/json"

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {

  try {

    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      )
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_CASE)) {
      return NextResponse.json(
        { success: false, message: "Action not allowed" },
        { status: 403 }
      )
    }

    const userId = BigInt(session.user.id)

    const { id } = await context.params

    const caseId = id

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

    const item = await prisma.cases_tbl.findUnique({
      where: {
        public_id: caseId,
      },

      include: {
        region: true,
        station: true,

        assignedTo: {
          select: {
            user_id: true,
            full_name: true,
            email: true,
          },
        },

        parties: {
          include: {
            advocates: true,
          },
        },

        financial: true,

        attachments: {
          orderBy: {
            uploadedAt: "desc",
          },
          include: {
            uploadedBy: true
          },
        },

        hearings: {
          orderBy: {
            hearing_date: "desc",
          },
          include: {
            case: true,
          },
        },
      },
    })

    const logs = await prisma.event_log_tbl.findMany({
      where: {
        entity: EntityType.CASE,
        entity_id: item?.case_id,
      },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    if (!item) {
      return NextResponse.json(
        { message: "Case not found" },
        { status: 404 }
      )
    }

    // Edit Authorization
    const recordOfficer = roles.includes("CASE_RECORDS_OFFICER") && hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)
    const clerkOfficer = roles.includes("LEGAL_CLERK") && hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)
    const flowOfficer = roles.includes("CASE_WORKFLOW_OFFICER") && hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)

    const canEdit = flowOfficer || recordOfficer || clerkOfficer

    return NextResponse.json(safeJson(
      {
        ...item,
        permissions: {
          canEdit,
          canEditWorkflow: flowOfficer,
          canEditRecords: recordOfficer,
          canClerkEdit: clerkOfficer,
        },
        logs
      }
    ))

  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { success: false, message: "Failed to fetch case" },
      { status: 500 }
    )
  }
}