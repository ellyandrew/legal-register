import { NextResponse, } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"

export async function POST(req: Request) {
  try {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
      return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const { current, new: newPassword } = await req.json()
    
    const userId = BigInt(session.user.id);

    if (!current || !newPassword) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      )
    }

    const user = await prisma.user_tbl.findUnique({
      where: {
        user_id: userId
      }
    })

    if (!user) {
      return Response.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Check current password
    const isValid = await bcrypt.compare(
      current,
      user.password || ""
    )

    if (!isValid) {
      return Response.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      )
    }

    // Prevent reuse
    const isSame = await bcrypt.compare(newPassword, user.password)

    if (isSame) {
      return Response.json(
        { error: "New password cannot be same as current password" },
        { status: 400 }
      )
    }

    // Hash new password
    const hashed = await bcrypt.hash(newPassword, 10)

    // Update
    await prisma.user_tbl.update({
      where: {
        user_id: user.user_id
      },
      data: {
        password: hashed
      }
    })

    // The Log activity
    await logActivity({
      userId: userId,
      action: EventAction.UPDATE,
      entity: EntityType.PASSWORD_RESET,
      description: `you changed your password`,
      req
    })

    return Response.json({ success: true })

  } catch (error) {
    return Response.json(
      { error: "Failed to update password" },
      { status: 500 }
    )
  }
}