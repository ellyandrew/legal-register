import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { currentPassword, newPassword } = await req.json()

    const user = await prisma.user_tbl.findUnique({
      where: { user_id: BigInt(session.user.id) }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password)

    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect current password" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    await prisma.user_tbl.update({
      where: { user_id: BigInt(user.user_id) },
      data: {
        password: hashedPassword,
        isActive: true,
        passwordSync: false
      }
    })

    await logActivity({
          userId: BigInt(user.user_id),
          action: EventAction.UPDATE,
          entity: EntityType.PASSWORD_RESET,
          description: `Changed default password`,
          req,
        })

    return NextResponse.json({ success: true })

  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}