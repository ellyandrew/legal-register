import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
    try {
        const { email, code } = await req.json()

        const record = await prisma.emailVerification.findFirst({
            where: {
                email,
                verified: false,
            },
            orderBy: { createdAt: "desc" }
        })

        if (!record) {
            return NextResponse.json({ error: "Invalid request" }, { status: 400 })
        }

        // check lock
        if (record.lockedUntil && record.lockedUntil > new Date()) {
            return NextResponse.json({
                error: "Too many attempts. Try again later."
            }, { status: 403 })
        }

        // check expiry
        if (record.expiresAt < new Date()) {
            return NextResponse.json({ error: "Code expired" }, { status: 400 })
        }

        const isValid = await bcrypt.compare(code, record.code)

        if (!isValid) {
            const attempts = record.attempts + 1

            await prisma.emailVerification.update({
                where: { id: record.id },
                data: {
                    attempts,
                    lockedUntil: attempts >= 5
                        ? new Date(Date.now() + 10 * 60 * 1000) // lock 10 mins
                        : null
                }
            })

            return NextResponse.json({
                error: `Invalid code (${attempts}/5)`
            }, { status: 400 })
        }

        // success
        await prisma.emailVerification.update({
            where: { id: record.id },
            data: {
                verified: true,
            }
        })

        const reset = await prisma.password_reset_tbl.findFirst({
            where: {
                user: {
                    email
                },
                expires_at: {
                    gt: new Date()
                }
            },
            orderBy: {
                created_at: "desc"
            }
        })

        if (!reset) {
            return NextResponse.json(
                { error: "Reset session expired. Request again." },
                { status: 400 }
            )
        }

        return NextResponse.json({ success: true, token: reset.token })

    } catch (error) {
        return NextResponse.json({ error: "Server error" }, { status: 500 })
    }
}