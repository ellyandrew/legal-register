import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { transporter } from "@/lib/mailer"
import { otpEmailTemplate } from "@/lib/emailTemplates/otpTemplate"

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    const last = await prisma.emailVerification.findFirst({
      where: { email },
      orderBy: { createdAt: "desc" }
    })

    // (30 sec)
    if (
      last?.lastSentAt &&
      Date.now() - new Date(last.lastSentAt).getTime() < 30000
    ) {
      return NextResponse.json({
        error: "Please wait before requesting again"
      }, { status: 429 })
    }

    // resend limit
    if (last && last.resendCount >= 5) {
      return NextResponse.json({
        error: "Too many resend requests"
      }, { status: 429 })
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const hashedCode = await bcrypt.hash(code, 10)

    await prisma.emailVerification.create({
      data: {
        email,
        code: hashedCode,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        resendCount: (last?.resendCount || 0) + 1,
        lastSentAt: new Date()
      }
    })

    await transporter.sendMail({
      from: `"KWS Service Request Desk" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Resent Verification Code",
      html: otpEmailTemplate("User", code),
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    return NextResponse.json({ error: "Failed to resend code" }, { status: 500 })
  }
}