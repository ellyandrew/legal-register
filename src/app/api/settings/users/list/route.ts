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

        if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_USER)) {
            return NextResponse.json(
                { error: "Action declined" },
                { status: 403 }
            )
        }

        // -----------------------------------
        // QUERY PARAMS
        // -----------------------------------

        const { searchParams } = new URL(req.url)

        const search = searchParams.get("search")?.trim() || ""
        const role = searchParams.get("role") || ""
        const status = searchParams.get("status") || ""
        const region = Number(searchParams.get("region_id") || "")
        const station = Number(searchParams.get("station_id") || "")

        const page = Number(searchParams.get("page") || 1)
        const limit = Number(searchParams.get("limit") || 10)

        const skip = (page - 1) * limit

        const userId = BigInt(session.user.id)

        // User access control
        const activeUser = await prisma.user_tbl.findFirst({
            where: {
                user_id: userId,
                isActive: true
            },
            include: {
                user_roles: {
                    include: {
                        role: true
                    },
                },
            },
        })

        if (!activeUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const roles = activeUser.user_roles.map(ur => ur.role.name)

        const isHOD = roles.includes("HOD_LEGAL") || roles.includes("SUPER_ADMIN")
        const isRegionalOfficer = roles.includes("REGIONAL_LEGAL_OFFICER")
        const isLegalOfficer = roles.includes("LEGAL_OFFICER")
        const isClerk = roles.includes("LEGAL_CLERK")

        if ((isHOD || isRegionalOfficer || isLegalOfficer || isClerk) && (!activeUser.region_id || !activeUser.station_id)) {
            return NextResponse.json(
                { error: "User location not assigned" },
                { status: 403 }
            )
        }

        // Where
        const where: any = {}

        // Filters

        if (role) {
            where.user_roles = {
                some: {
                    role: {
                        name: role
                    }
                }
            }
        }

        if (status) {
            where.isActive = status === "ACTIVE"
        }

        if (region) {
            where.region_id = region
        }

        if (station) {
            where.station_id = station
        }

        // SEARCH
        if (search) {
            where.OR = [

                {
                    full_name: {
                        contains: search
                    },
                },

                {
                    username: {
                        contains: search
                    },
                },
            ]
        }

        // Location filter
        if (isHOD) {
            // no restriction
        }
        else if (isRegionalOfficer) {
            where.region_id = activeUser.region_id
        }

        // Fetch

        const [users, total] = await Promise.all([

            prisma.user_tbl.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },

                include: {
                    region: {
                        select: {
                            region_name: true
                        }
                    },

                    station: {
                        select: {
                            station_name: true
                        }
                    },
                    user_roles: {
                        include: {
                            role: true
                        },
                    },
                    event_logs: {
                        take: 1,
                        orderBy: {
                            createdAt: "desc"
                        },
                        select: {
                            action: true,
                            description: true,
                            createdAt: true
                        },
                    },
                },
            }),

            prisma.user_tbl.count({ where }),
        ])

        return NextResponse.json(
            safeJson({
                success: true,
                data: users,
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
            "FETCH ACTIVE CASES ERROR:",
            error
        )

        return NextResponse.json(
            {
                error: "Failed to fetch cases",
            },
            { status: 500 }
        )
    }
}
