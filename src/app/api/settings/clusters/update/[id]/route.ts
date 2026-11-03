import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

import { logActivity } from "@/lib/logger"
import { hasPermission } from "@/lib/permissions"

import { EventAction, EntityType } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function PUT(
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
        { success: false, message: "User Unauthorized" },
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
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const { id } = await params

    const clusterId = Number(id)

    if (isNaN(clusterId)) {
      return NextResponse.json(
        { success: false, message: "Invalid cluster id" },
        { status: 400 }
      )
    }

    const body = await req.json()

    const {
      name,
      is_active,
      description,
    } = body

    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, message: "Cluster name is required" },
        { status: 400 }
      )
    }

    // EXISTING
    const existing = await prisma.cluster_tbl.findUnique({
      where: {
        cluster_id: clusterId,
      },
    })

    if (!existing) {
      return NextResponse.json(
        { success:false , message: "Cluster not found" },
        { status: 404 }
      )
    }

    // DUPLICATE CHECK
    const duplicate = await prisma.cluster_tbl.findFirst({
      where: {
        name: name.trim().toUpperCase(),
        NOT: {
          cluster_id: clusterId,
        },
      },
    })

    if (duplicate) {
      return NextResponse.json(
        { success: false , message: "Cluster name already exists" },
        { status: 409 }
      )
    }

    // UPDATE
    const updated = await prisma.cluster_tbl.update({
      where: {
        cluster_id: clusterId,
      },
      data: {
        name: name.trim().toUpperCase(),
        is_active,
        description: description?.trim() || "",
      },
    })

    // CHANGES
    const changes = []

    if (existing.name !== updated.name) {
      changes.push({
        field: "name",
        label: "Cluster Name",
        from: existing.name,
        to: updated.name,
      })
    }

    if (existing.is_active !== updated.is_active) {
      changes.push({
        field: "is_active",
        label: "Cluster Status",
        from: existing.is_active,
        to: updated.is_active,
      })
    }

    if (
      (existing.description || "") !==
      (updated.description || "")
    ) {
      changes.push({
        field: "description",
        label: "Description",
        from: existing.description,
        to: updated.description,
      })
    }

    // LOG
    await logActivity({
      userId: BigInt(session.user.id),
      entity: EntityType.CLUSTER,
      action: EventAction.UPDATE,
      description: `Updated cluster details`,
      meta: {
        changes,
      },
      req,
    })

    return NextResponse.json({
      success: true,
    })

  } catch (error) {

    console.error("UPDATE CLUSTER ERROR:", error)

    return NextResponse.json(
      { error: "Failed to update cluster" },
      { status: 500 }
    )
  }
}