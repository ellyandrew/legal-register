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
                { success: false, message: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_ADVOCATES)) {
            return NextResponse.json(
                { success: false, message: "Action declined" },
                { status: 403 }
            )
        }

        const { searchParams } = new URL(req.url)

        const search = searchParams.get("search")?.trim() || ""
        const is_external = searchParams.get("is_external") || ""
        const status = searchParams.get("status") || ""

        const page = Math.max(1, Number(searchParams.get("page")) || 1)
        const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 10))

        const skip = (page - 1) * limit

        const where: any = {}

        if (is_external === "true" || is_external === "false") {
            where.is_external = is_external === "true"
        }

        if (status === "ACTIVE" || status === "INACTIVE") {
            where.is_active = status === "ACTIVE"
        }

        if (search) {
            where.full_name = {
                contains: search,
            }
        }

        const [advocates, total] = await Promise.all([

            prisma.advocates_tbl.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    full_name: "asc",
                },
                select: {
                    public_id: true,
                    full_name: true,
                    law_firm: true,
                    email: true,
                    phone: true,
                    address: true,
                    is_external: true,
                    is_active: true,
                    has_access: true,
                    advocateRegions: {
                        select: {
                            region: {
                                select: {
                                    region_id: true,
                                    region_name: true,
                                },
                            },
                        },
                    },
                },
            }),

            prisma.advocates_tbl.count({ where }),
        ])

        return NextResponse.json(
            safeJson({
                success: true,
                data: advocates,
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
            "FETCH ADVOCATES ERROR:",
            error
        )

        return NextResponse.json(
            {
                error: "Failed to fetch advocates",
            },
            { status: 500 }
        )
    }
}
