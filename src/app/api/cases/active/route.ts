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

        if (!hasPermission(session.user.permissions, PERMISSIONS.VIEW_ALL_CASES)) {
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
        const caseType = Number(searchParams.get("caseType") || "")
        const courtType = searchParams.get("courtType")?.trim() || ""
        const divisionId = Number(searchParams.get("division_id") || "")
        const caseCodeId = Number(searchParams.get("case_code_id") || "")
        const status = searchParams.get("status") || ""
        const stage = searchParams.get("stage") || ""
        const region = Number(searchParams.get("region_id") || "")
        const station = Number(searchParams.get("station_id") || "")

        const page = Number(searchParams.get("page") || 1 )
        const limit = Number(searchParams.get("limit") || 10 )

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

        const isHOD = roles.includes("HOD_LEGAL") || roles.includes("SUPER_ADMIN") || roles.includes("CASE_WORKFLOW_OFFICER") || roles.includes("CASE_RECORDS_OFFICER")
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

        // ACTIVE ONLY
        where.case_stage = {
            notIn: ["CLOSED"],
        }

        // Filters

        if (caseType) {
            where.cluster_id = caseType
        }

        if (courtType) {
            where.courts = {
                is: { court_type: courtType },
            }
        }

        if (Number.isInteger(divisionId) && divisionId > 0) {
            where.division_id = divisionId
        }

        if (Number.isInteger(caseCodeId) && caseCodeId > 0) {
            where.case_code_id = caseCodeId
        }

        if (status) {
            where.status = status
        }

        if (stage) {
            where.case_stage = stage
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
                    case_number: {
                        contains: search
                    },
                },

                {
                    reference_number: {
                        contains: search
                    },
                },
            ]
        }

        // // Location filter
        if (isHOD || isClerk) {
            // no restriction
        }
        else if (isRegionalOfficer || isLegalOfficer) {
            where.region_id = activeUser.region_id
        }

        // else if (isLegalOfficer) {
        //     where.station_id = activeUser.station_id
        // }

        // Fetch

        const [cases, total] = await Promise.all([

            prisma.cases_tbl.findMany({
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

                    cluster: {
                        select: {
                            cluster_id: true,
                            name: true,
                            code: true,
                        },
                    },

                    parties: {
                        select: {
                            party_id: true,
                            name: true,
                            party_type: true,
                        },
                    },

                    assignedTo: {
                        select: {
                            user_id: true,
                            full_name: true,
                        },
                    },

                    courts: {
                        select: {
                            court_type: true,
                            court_name: true,
                        },
                    },

                    _count: {
                        select: {
                            hearings: true,
                            attachments: true,
                        },
                    },
                },
            }),

            prisma.cases_tbl.count({ where }),
        ])

        return NextResponse.json(
            safeJson({
                success: true,
                data: cases,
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
