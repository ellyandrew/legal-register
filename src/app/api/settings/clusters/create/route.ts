import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

import { EventAction, EntityType } from "@/lib/constants/activity"

import { logActivity } from "@/lib/logger"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function POST(req: NextRequest) {

  try {

    const session = await getServerSession(authOptions)

    if (
      !session ||
      !session.user?.id ||
      !session.user?.permissions?.length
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

    const actingId =
      BigInt(session.user.id)

    const body =
      await req.json()

    const {
      name,
      description,
    } = body

    // VALIDATION
    if (!name?.trim()) {

      return NextResponse.json(
        { error: "Cluster name is required" },
        { status: 400 }
      )
    }

    // CHECK EXISTING NAME
    const existing =
      await prisma.cluster_tbl.findFirst({
        where: {
          name: {
            equals: name.trim(),
          },
        },
      })

    if (existing) {

      return NextResponse.json(
        { error: "Cluster already exists" },
        { status: 409 }
      )
    }

    // GENERATE CODE Example: CLS-0001 CLS-0002
    const latestCluster =
      await prisma.cluster_tbl.findFirst({
        orderBy: {
          cluster_id: "desc",
        },
      })

    const nextId =
      (latestCluster?.cluster_id || 0) + 1

    const generatedCode =
      `CLS-${String(nextId).padStart(4, "0")}`

    // CREATE CLUSTER
    const cluster =
      await prisma.cluster_tbl.create({
        data: {
          name: name.trim().toUpperCase(),

          code: generatedCode,

          description:
            description?.trim() || "",

          is_active: true,
        },
      })

    // ---------------- LOG ACTIVITY ----------------
    await logActivity({
      userId: actingId,

      action: EventAction.CREATE,

      entity: EntityType.CLUSTER,

      description:
        `Created legal cluster ${cluster.code}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Cluster created successfully",
      cluster,
    })

  } catch (error) {

    console.error(
      "CREATE CLUSTER ERROR:",
      error
    )

    return NextResponse.json(
      {
        error: "Failed to create cluster",
      },
      { status: 500 }
    )
  }
}