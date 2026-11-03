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
import { diffCases } from "@/lib/diff/caseDiff"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/

const DUPLICATE_MESSAGE = "Another advocate with this email already exists"

const FIELD_LABELS: Record<string, string> = {
  full_name: "name",
  law_firm: "law firm",
  email: "email",
  phone: "phone",
  address: "address",
  is_external: "external",
  is_active: "active",
}

const show = (value: unknown) => {
  if (typeof value === "boolean") return value ? "yes" : "no"
  if (value === null || value === "") return "none"
  return String(value)
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_ADVOCATE)) {
      return NextResponse.json(
        { success: false, message: "Action denied" },
        { status: 403 }
      )
    }

    const actorId = BigInt(session.user.id)

    const { id: public_id } = await params

    if (!public_id) {
      return NextResponse.json(
        { success: false, message: "Invalid advocate" },
        { status: 400 }
      )
    }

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

    const existing = await prisma.advocates_tbl.findUnique({
      where: { public_id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Advocate not found" },
        { status: 404 }
      )
    }

    const duplicate = await prisma.advocates_tbl.findFirst({
      where: {
        email,
        NOT: { public_id },
      },
    })

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: DUPLICATE_MESSAGE },
        { status: 409 }
      )
    }

    const data = {
      full_name,
      law_firm,
      email,
      phone,
      address,
      is_external:
        typeof is_external === "boolean" ? is_external : existing.is_external,
      is_active:
        typeof is_active === "boolean" ? is_active : existing.is_active,
    }

    const changes = diffCases(existing, data)

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    const advocate = await prisma.advocates_tbl.update({
      where: { public_id },
      data,
    })

    await logActivity({
      userId: actorId,
      action: EventAction.UPDATE,
      entity: EntityType.ADVOCATE,
      description: `Updated advocate details`,
      meta: { changes},
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Advocate updated successfully",
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, message: "Advocate not found" },
          { status: 404 }
        )
      }

      if (error.code === "P2002") {
        return NextResponse.json(
          { success: false, message: DUPLICATE_MESSAGE },
          { status: 409 }
        )
      }
    }

    console.error("UPDATE ADVOCATE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}