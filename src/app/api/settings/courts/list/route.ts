import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"
import { safeJson } from "@/lib/json"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export async function GET(req: NextRequest) {
    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id || !session?.user?.permissions?.length) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_COURTS)) {
            return NextResponse.json(
                { error: "Action declined" },
                { status: 403 }
            )
        }

        const { searchParams } = new URL(req.url)

        const search = searchParams.get("search")?.trim() || ""
        const court_type = searchParams.get("court_type")?.trim() || ""

        const page = Math.max(1, Number(searchParams.get("page")) || 1)
        const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 10))

        const skip = (page - 1) * limit


        const where: any = {}

        if (court_type) {
            where.court_type = court_type
        }

        if (search) {
            where.court_name = {
                contains: search,
            }
        }

        const [courts, total] = await Promise.all([

            prisma.court_tbl.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    court_name: "asc",
                },
                include: {
                    _count: {
                        select: {
                            cases: true,
                        },
                    },
                },
            }),

            prisma.court_tbl.count({ where }),
        ])

        return NextResponse.json(
            safeJson({
                success: true,
                data: courts,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            })
        )
    } catch (error) {

        console.error(
            "FETCH COURTS ERROR:",
            error
        )

        return NextResponse.json(
            {
                error: "Failed to fetch courts",
            },
            { status: 500 }
        )
    }
}