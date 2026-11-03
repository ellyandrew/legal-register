import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

import { logActivity } from "@/lib/logger"
import { hasPermission } from "@/lib/permissions"

import { EventAction, EntityType } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const session = await getServerSession(authOptions)

    if (
      !session?.user?.id ||
      !session?.user?.permissions?.length
    ) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    if (
      !hasPermission(
        session.user.permissions,
        PERMISSIONS.MANAGE_CLUSTERS
      )
    ) {
      return NextResponse.json(
        { error: "Action denied" },
        { status: 403 }
      )
    }

    const { id } = await params

    const clusterId = Number(id)

    if (isNaN(clusterId)) {
      return NextResponse.json(
        { error: "Invalid cluster id" },
        { status: 400 }
      )
    }

    // EXISTING
    const existing = await prisma.cluster_tbl.findUnique({
      where: {
        cluster_id: clusterId,
      },
      include: {
        _count: {
          select: {
            cases: true,
          },
        },
      },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "Cluster not found" },
        { status: 404 }
      )
    }

    // PREVENT DELETE IF CASES EXIST
    if (existing._count.cases > 0) {
      return NextResponse.json(
        {
          error:
            "Cluster cannot be deleted because it has linked cases",
        },
        { status: 400 }
      )
    }

    // DELETE
    await prisma.cluster_tbl.delete({
      where: {
        cluster_id: clusterId,
      },
    })

    // LOG
    await logActivity({
      userId: BigInt(session.user.id),
      entity: EntityType.CLUSTER,
      action: EventAction.DELETE,
      description: `Deleted cluster ${existing.name}`,
      req,
    })

    return NextResponse.json({
      success: true,
    })

  } catch (error) {

    console.error("DELETE CLUSTER ERROR:", error)

    return NextResponse.json(
      { error: "Failed to delete cluster" },
      { status: 500 }
    )
  }
}