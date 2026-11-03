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

        if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_HEARING)) {
            return NextResponse.json(
                { success: false, message: "Action declined" },
                { status: 403 }
            )
        }

        const { searchParams } = new URL(req.url)

        const search = searchParams.get("search")?.trim() || ""
        const courtType = searchParams.get("courtType") || ""
        const status = searchParams.get("status") || ""

        const region = Number(searchParams.get("region_id") || "")
        const station = Number(searchParams.get("station_id") || "")

        const fromDate = searchParams.get("fromDate")
        const toDate = searchParams.get("toDate")

        const page = Number(searchParams.get("page") || 1)
        const limit = Number(searchParams.get("limit") || 10)

        const skip = (page - 1) * limit
        const userId = BigInt(session.user.id)

        // ------------------------------------------------
        // ACTIVE USER
        // ------------------------------------------------

        const activeUser = await prisma.user_tbl.findFirst({
            where: {
                user_id: userId,
                isActive: true,
            },

            include: {
                user_roles: {
                    include: {
                        role: true,
                    },
                },
            },
        })

        if (!activeUser) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            )
        }

        const roles = activeUser.user_roles.map(
            (ur) => ur.role.name
        )

        const isHOD = roles.includes("HOD_LEGAL") || roles.includes("SUPER_ADMIN") || roles.includes("CASE_WORKFLOW_OFFICER") || roles.includes("CASE_RECORDS_OFFICER")
        const isRegionalOfficer = roles.includes("REGIONAL_LEGAL_OFFICER")
        const isLegalOfficer = roles.includes("LEGAL_OFFICER")
        const isClerk = roles.includes("LEGAL_CLERK")

        if ((isHOD || isRegionalOfficer || isLegalOfficer || isClerk) && (!activeUser.region_id || !activeUser.station_id)) {
            return NextResponse.json(
                { success: false, message: "User location not assigned" },
                { status: 403 }
            )
        }

        // ------------------------------------------------
        // WHERE
        // ------------------------------------------------

        const where: any = {
            case: {
                status: {
                    notIn: ["CLOSED", "SETTLED"],
                },
            },
        }

        // Court type filter
        if (courtType) {
            where.case = {
                ...where.case,
                courts: {
                    is: {
                        court_type: courtType,
                    },
                },
            }
        }

        // Search
        if (search) {
            where.case.OR = [
                {
                    case_number: {
                        contains: search,
                    },
                },

                {
                    reference_number: {
                        contains: search,
                    },
                },

                {
                    parties: {
                        some: {
                            name: {
                                contains: search,
                            },
                        },
                    },
                },
            ]
        }

        // Region / station filters
        if (region) {
            where.case.region_id = region
        }

        if (station) {
            where.case.station_id = station
        }

        // Role restrictions
        // if (!isHOD) {
        //     if (isRegionalOfficer) {
        //         where.case.region_id =
        //             activeUser.region_id
        //     }

        //     if (isLegalOfficer || isClerk) {
        //         where.case.station_id =
        //             activeUser.station_id
        //     }
        // }

        // ---------------------------------------------
        // STATUS FILTER
        // ---------------------------------------------

        const today = new Date()

        const startOfDay = new Date(today)
        startOfDay.setHours(0, 0, 0, 0)

        const endOfDay = new Date(today)
        endOfDay.setHours(23, 59, 59, 999)

        if (status === "TODAY") {
            where.hearing_date = {
                gte: startOfDay, lte: endOfDay,
            }
        }

        if (status === "UPCOMING") {
            where.OR = [
                {
                    next_date: {
                        not: null,
                        gt: endOfDay,
                    },
                },
                {
                    AND: [
                        { next_date: null },
                        { hearing_date: { gt: endOfDay } },
                    ],
                },
            ]
        }

        if (status === "COMPLETED") {
            where.hearing_date = {
                lt: startOfDay,
            }
        }

        // Date range
        if (fromDate || toDate) {
            where.hearing_date = {
                ...(where.hearing_date || {}),
                ...(fromDate && {
                    gte: new Date(fromDate),
                }),
                ...(toDate && {
                    lte: new Date(toDate),
                }),
            }
        }

        // ------------------------------------------------
        // FETCH
        // ------------------------------------------------

        const [hearings, total] =
            await Promise.all([

                prisma.hearing_tbl.findMany({
                    where,
                    skip,
                    take: limit,

                    orderBy: {
                        hearing_date: "asc",
                    },

                    include: {
                        case: {
                            select: {
                                case_id: true,
                                public_id: true,
                                case_number: true,
                                reference_number: true,
                                case_stage: true,
                                status: true,

                                courts: {
                                    select: {
                                        court_name: true,
                                        court_type: true,
                                    },
                                },

                                cluster: {
                                    select: {
                                        cluster_id: true,
                                        name: true,
                                    }
                                },

                                region: {
                                    select: {
                                        region_name: true,
                                    },
                                },

                                station: {
                                    select: {
                                        station_name: true,
                                    },
                                },

                                assignedTo: {
                                    select: {
                                        full_name: true
                                    },
                                }
                            },
                        },
                    },
                }),

                prisma.hearing_tbl.count({
                    where,
                }),
            ])

        return NextResponse.json(
            safeJson({
                success: true,
                data: hearings,

                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(
                        total / limit
                    ),
                },
            })
        )
    } catch (error) {
        console.error(
            "FETCH HEARINGS ERROR:",
            error
        )

        return NextResponse.json(
            {
                error:
                    "Failed to fetch hearings",
            },
            { status: 500 }
        )
    }
}