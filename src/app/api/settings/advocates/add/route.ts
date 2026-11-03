import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { Prisma } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"
import { formatText } from "@/lib/helper/formatText"


const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/

const DUPLICATE_MESSAGE = "An advocate with this email already exists"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_ADVOCATE)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const actorId = BigInt(session.user.id)

    const body = await req.json()

    let {
      full_name,
      law_firm,
      email,
      phone,
      address,
      is_external,
      is_active,
    } = body

    full_name = full_name?.trim()
    law_firm = law_firm?.trim()
    email = email?.trim().toLowerCase()
    phone = phone?.trim()
    address = address?.trim() || null

    if (!full_name || !law_firm || !email || !phone) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      )
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email address" },
        { status: 400 }
      )
    }

    if (!PHONE_REGEX.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Invalid phone number" },
        { status: 400 }
      )
    }

    const existingAdvocate = await prisma.advocates_tbl.findFirst({
      where: { email },
    })

    if (existingAdvocate) {
      return NextResponse.json(
        { success: false, message: DUPLICATE_MESSAGE },
        { status: 409 }
      )
    }

    const advocate = await prisma.advocates_tbl.create({
      data: {
        full_name,
        law_firm,
        email,
        phone,
        address,
        is_external: is_external === true,
        is_active: is_active !== false,
      },
    })

    // LOG ACTIVITY
    await logActivity({
      userId: actorId,
      action: EventAction.CREATE,
      entity: EntityType.ADVOCATE,
      description: `Created ${advocate.is_external ? "external " : ""}advocate ${formatText(advocate.full_name)} of ${advocate.law_firm} (${advocate.email})`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Advocate created successfully",
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: DUPLICATE_MESSAGE },
        { status: 409 }
      )
    }

    console.error("CREATE ADVOCATE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}