import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"

const validateEmail = (email: string) => {
  return /^[a-zA-Z0-9._%+-]+@kws\.go\.ke$/.test(email)
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_USER)) {
      return NextResponse.json({ success: false , message: "Action denied" }, { status: 403 })
    }

    const actorId = BigInt(session.user.id)

    const body = await req.json()

    let {
      name,
      email,
      id_est,
      role,
      region,
      station,
    } = body

    name = name?.trim()
    email = email?.trim().toLowerCase()
    id_est = id_est?.trim()
    const role_name = role?.trim()

    if (
      !name ||
      !email ||
      !id_est ||
      !role_name ||
      !region ||
      !station 
    ) {
      return NextResponse.json(
        { success: false , message: "Missing required fields" },
        { status: 400 }
      )
    }

    if (!validateEmail(email)) {
      return NextResponse.json(
        { success: false , message: "Invalid email. Use work email" },
        { status: 400 }
      )
    }

    const region_id = Number(region)
    const station_id = Number(station)
  
    if (
      !Number.isInteger(region_id) ||
      region_id <= 0 ||
      !Number.isInteger(station_id) ||
      station_id <= 0
    ) {
      return NextResponse.json(
        { success: false , message: "Invalid fields provided" },
        { status: 400 }
      )
    }

    const stationRecord = await prisma.station_tbl.findFirst({
      where: {
        station_id,
        region_id,
      },
      select: { station_id: true },
    })

    if (!stationRecord) {
      return NextResponse.json(
        { success: false, message: "Selected station does not belong to the selected region" },
        { status: 400 }
      )
    }

    const username = email.split("@")[0]

    // Check duplicates
    const existingUser = await prisma.user_tbl.findFirst({
      where: {
        OR: [{ email }, { id_est }, { username }],
      },
    })

    if (existingUser) {
      return NextResponse.json(
        { success: false , message: "User with email or ID already exists" },
        { status: 409 }
      )
    }

    // Get role from DB
    const roleRecord = await prisma.roles.findUnique({
      where: { name: role_name },
    })

    if (!roleRecord) {
      return NextResponse.json(
        { success: false , message: "Invalid role selected" },
        { status: 400 }
      )
    }

    if (role_name === "SUPER_ADMIN") {
      const count = await prisma.user_roles.count({
        where: {
          role_id: roleRecord.role_id,
        },
      })

      if (count >= 3) {
        return NextResponse.json(
          { success: false , message: "Maximum Administrator limit reached" },
          { status: 400 }
        )
      }
    }

    const hashedIdEst = await bcrypt.hash(id_est, 10)

    // Create user WITH role
    const { user, linkedAdvocate } = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user_tbl.create({
        data: {
          email,
          username,
          id_est,
          full_name: name,
          region_id,
          station_id,
          password: hashedIdEst,
          isActive: true,
          passwordSync: true,
          user_roles: {
            create: {
              role_id: roleRecord.role_id,
            },
          },
        },
      })

      const advocate = role_name === "LEGAL_OFFICER"
        ? await tx.advocates_tbl.findFirst({
            where: { email },
            select: { advocate_id: true },
          })
        : null

      if (advocate) {
        await tx.advocates_tbl.update({
          where: { advocate_id: advocate.advocate_id },
          data: {
            user_id: createdUser.user_id,
            has_access: true,
          },
        })
      }

      return { user: createdUser, linkedAdvocate: advocate }
    })

    // LOG ACTIVITY
    await logActivity({
      userId: actorId,
      action: EventAction.CREATE,
      entity: EntityType.USER,
      description: `Created user ${formatText(user.full_name)} of email (${user.email}) with role ${formatText(roleRecord.name)}${linkedAdvocate ? " and linked advocate access" : ""}`,
      req
    })

    return Response.json({ success: true, message: "User created successfully" })

  } catch (error) {
    console.error("CREATE USER ERROR:", error)

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "A user or advocate record already uses one of these details" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
