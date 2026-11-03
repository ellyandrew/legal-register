import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"

import { EntityType, EventAction } from "@/lib/constants/activity"

const ROLE_PRIORITY: Record<string, number> = {
  SYSTEM_ADMIN: 7,
  HOD_LEGAL: 6,
  REGIONAL_LEGAL_OFFICER: 5,
  LEGAL_OFFICER: 4,
  CASE_WORKFLOW_OFFICER: 3,
  CASE_RECORDS_OFFICER: 2,
  LEGAL_CLERK: 1,
}

export async function PUT(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: string }>
  }
) {
  try {
    const session =
      await getServerSession(
        authOptions
      )

    if (
      !session?.user?.id ||
      !session?.user?.permissions
        ?.length
    ) {
      return NextResponse.json(
        {
          error:
            "Unauthorized",
        },
        { status: 401 }
      )
    }

    if (
      !hasPermission(
        session.user
          .permissions,
        PERMISSIONS.UPDATE_USER
      )
    ) {
      return NextResponse.json(
        {
            success: false,
            message: "Action declined",
        },
        { status: 403 }
      )
    }

    const { id } = await params
    const targetUserId = BigInt(id)
    const actingUserId = BigInt(session.user.id)

    const { role } = await req.json()

    if (!role) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Role is required",
        },
        { status: 400 }
      )
    }

    // Target user
    const targetUser =
      await prisma.user_tbl.findUnique(
        {
          where: {
            user_id:
              targetUserId,
          },
          include: {
            user_roles:
              {
                include:
                  {
                    role: true,
                  },
              },
          },
        }
      )

    if (!targetUser) {
      return NextResponse.json(
        {
            success: false,
            message:
            "User not found",
        },
        { status: 404 }
      )
    }

    // Acting user
    const actingUser = await prisma.user_tbl.findUnique(
        {
          where: {
            user_id:
              actingUserId,
          },
          include: {
            user_roles:
              {
                include:
                  {
                    role: true,
                  },
              },
          },
        }
      )

    if (!actingUser) {
      return NextResponse.json(
        {
            success: false,
            message:
            "Acting user not found",
        },
        { status: 404 }
      )
    }

    const getHighestRole =
      (
        roles: any[]
      ) =>
        roles.reduce(
          (
            highest,
            ur
          ) =>
            !highest ||
            ROLE_PRIORITY[
              ur.role
                .name
            ] >
              ROLE_PRIORITY[
                highest
              ]
              ? ur.role
                  .name
              : highest,
          null
        )

    const targetHighestRole =
      getHighestRole(
        targetUser.user_roles
      )

    const actingHighestRole =
      getHighestRole(
        actingUser.user_roles
      )

    // Cannot edit equal/higher
    if (
      ROLE_PRIORITY[
        targetHighestRole
      ] >=
      ROLE_PRIORITY[
        actingHighestRole
      ]
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You cannot modify this user's role",
        },
        { status: 403 }
      )
    }

    // Cannot assign above self
    if (
      ROLE_PRIORITY[
        role
      ] >
      ROLE_PRIORITY[
        actingHighestRole
      ]
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Cannot assign role higher than your own",
        },
        { status: 403 }
      )
    }

    const roleRecord =
      await prisma.roles.findUnique(
        {
          where: {
            name: role,
          },
        }
      )

    if (!roleRecord) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid role",
        },
        { status: 400 }
      )
    }

    const previousRoles =
      targetUser.user_roles.map(
        (r) =>
          r.role.name
      )

    await prisma.$transaction(
      async (tx) => {
        await tx.user_roles.deleteMany(
          {
            where: {
              user_id:
                targetUserId,
            },
          }
        )

        await tx.user_roles.create(
          {
            data: {
              user_id: targetUserId,
              role_id: roleRecord.role_id,
            },
          }
        )
      }
    )

    // Changes
    const changes = []

    if (targetUser.user_roles[0]?.role.name !== role) {
      changes.push({
        field: "role",
        from: targetUser.user_roles[0]?.role.name,
        to: role
      })
    }

    await logActivity({
      userId: actingUserId,
      action: EventAction.UPDATE,
      entity: EntityType.USER,
      description: `Updated role for ${targetUser.username}`,
      meta: {
        changes
      },

      req,
    })

    return NextResponse.json({
      success: true,
      message:
        "Role updated successfully",
    })
  } catch (err: any) {
    console.error(
      "ROLE UPDATE ERROR:",
      err
    )

    return NextResponse.json(
      {
        error:
          err.message ||
          "Failed to update role",
      },
      { status: 500 }
    )
  }
}