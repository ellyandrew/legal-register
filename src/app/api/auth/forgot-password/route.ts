import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { transporter } from "@/lib/mailer"
import { otpEmailTemplate } from "@/lib/emailTemplates/otpTemplate"
import { EventAction, EntityType } from "@/lib/constants/activity"
import { logActivity } from "@/lib/logger"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    let { email } = body

    email = email.trim().toLowerCase()

    const user = await prisma.user_tbl.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json({ success: true })
    }

    const last = await prisma.emailVerification.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" }
    })

    if (last?.lastSentAt && Date.now() - new Date(last.lastSentAt).getTime() < 30000
    ) {
      return NextResponse.json({
        error: "Please wait before requesting again"
      }, { status: 429 })
    }

    if (last && last.resendCount >= 5) {
      return NextResponse.json({
        error: "Too many requests. Try again later"
      }, { status: 429 })
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const hashedCode = await bcrypt.hash(code, 10)
    const resetToken = crypto.randomBytes(32).toString("hex")

    await prisma.emailVerification.create({
      data: {
        email,
        code: hashedCode,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        resendCount: (last?.resendCount || 0) + 1,
        lastSentAt: new Date()
      },
    })

    await prisma.password_reset_tbl.create({
      data: {
        user_id: BigInt(user.user_id),
        token: resetToken,
        expires_at: new Date(Date.now() + 10 * 60 * 1000)
      }
    })

    await transporter.sendMail({
      from: `"Legal Register Password Reset" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Your Verification Code",
      html: otpEmailTemplate(user.full_name, code),
    })

    await logActivity({
      userId: BigInt(user.user_id),
      entityId: user.user_id,
      action: EventAction.PASSWORD_RESET,
      entity: EntityType.USER,
      description: `User requested password reset`,
      req,
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    // console.error(error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}