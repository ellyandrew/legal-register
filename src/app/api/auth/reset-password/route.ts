import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { logActivity } from "@/lib/logger"
import { EventAction, EntityType } from "@/lib/constants/activity"

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json()

    if (!token || !newPassword) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: 400 }
      )
    }

    const reset = await prisma.password_reset_tbl.findFirst({
      where: {
        token,
        expires_at: {
          gt: new Date()
        }
      }
    })

    if (!reset) {
      return NextResponse.json(
        { error: "Invalid or expired reset link" },
        { status: 400 }
      )
    }

    const user = await prisma.user_tbl.findUnique({
      where: { user_id: reset.user_id }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await prisma.user_tbl.update({
      where: { user_id: user.user_id },
      data: {
        password: hashedPassword
      }
    })

    await prisma.password_reset_tbl.delete({
      where: { id: reset.id }
    })

    // Log activity
    await logActivity({
      userId: BigInt(user.user_id),
      action: EventAction.PASSWORD_RESET,
      entity: EntityType.USER,
      description: "User reset password via OTP successfully",
      req
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}