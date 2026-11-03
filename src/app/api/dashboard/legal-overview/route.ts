import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { CaseStage, CaseStatus, DocStatus } from "@prisma/client"
import { safeJson } from "@/lib/json"

export async function GET() {

    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id || !session?.user?.permissions?.length) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const userId = BigInt(session.user.id)

        // User access control
        const user = await prisma.user_tbl.findFirst({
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

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }

        const roles = user.user_roles.map(ur => ur.role.name)

        const isHOD = roles.includes("HOD_LEGAL") || roles.includes("CASE_WORKFLOW_OFFICER") || roles.includes("CASE_RECORDS_OFFICER")
        const isRegionalOfficer = roles.includes("REGIONAL_LEGAL_OFFICER")
        const isLegalOfficer = roles.includes("LEGAL_OFFICER")
        const isClerk = roles.includes("LEGAL_CLERK")

        const where: any = {}

        // if (isHOD) {
        //     // no filter
        // }

        // else if (isRegionalOfficer) {
        //     where.region_id = Number(user.region_id)
        // }

        // // Clerk, legal officer
        // else {
        //     where.station_id = Number(user.station_id)
        // }

        const [totalCases, activeCases, closedCases, appeals, hearings, exposureAgg, savingsAgg,] = await Promise.all([

            prisma.cases_tbl.count({
                where,
            }),

            prisma.cases_tbl.count({
                where: {
                    ...where,
                    status: {
                        not: CaseStatus.CLOSED,
                    },
                },
            }),

            prisma.cases_tbl.count({
                where: {
                    ...where,
                    status: CaseStatus.CLOSED,
                },
            }),

            prisma.cases_tbl.count({
                where: {
                    ...where,
                    status: CaseStatus.APPEAL_FILED,
                },
            }),

            prisma.hearing_tbl.count({
                where: {
                    case: where,
                    hearing_date: {
                        gte: new Date(),
                    },
                },
            }),

            prisma.caseFinancial.aggregate({
                where: {
                    case: where,
                },
                _sum: {
                    amount_claimed: true,
                },
            }),

            prisma.caseFinancial.aggregate({
                where: {
                    case: where,
                },
                _sum: {
                    saving: true,
                },
            }),

        ])

        // Role based stats
        let hod = null
        let regional = null
        let officer = null
        let clerk = null

        // HOD
        if (isHOD) {

            const [regions, approvalQueue, auditFlags] = await Promise.all([

                prisma.region_tbl.count(),

                prisma.cases_tbl.count({
                    where: {
                        case_stage: CaseStage.PENDING,
                    },
                }),

                prisma.cases_tbl.count({
                    where: {
                        status: CaseStatus.ACTIVE_AWAITING_JUDGMENT,
                    },
                }),

            ])

            hod = {
                regions,
                approvalQueue,
                auditFlags,
            }
        }

        // REGIONAL
        if (isRegionalOfficer) {

            const [stations, officers, overdueCases] = await Promise.all([

                prisma.station_tbl.count({
                    where: {
                        region_id: Number(user.region_id),
                    },
                }),

                prisma.user_tbl.count({
                    where: {
                        region_id: Number(user.region_id),
                    },
                }),

                prisma.cases_tbl.count({
                    where: {
                        region_id: Number(user.region_id),
                        status: {
                            not: CaseStatus.CLOSED,
                        },
                        hearings: {
                            some: {
                                next_date: {
                                    lt: new Date(),
                                }
                            },
                        },
                    },
                }),

            ])

            regional = {
                stations,
                regionCases: activeCases,
                officers,
                overdueCases,
            }
        }

        // LEGAL OFFICER
        if (isLegalOfficer) {

            const [myCases, pendingUpdates, myHearings] = await Promise.all([

                prisma.cases_tbl.count({
                    where: {
                        assigned_to_id: userId,
                    },
                }),

                prisma.cases_tbl.count({
                    where: {
                        assigned_to_id: userId,
                        case_stage: CaseStage.EDIT,
                    },
                }),

                prisma.hearing_tbl.count({
                    where: {
                        case: {
                            assigned_to_id: userId,
                        },
                        hearing_date: {
                            gte: new Date(),
                        },
                    },
                }),

            ])

            officer = {
                myCases,
                hearings: myHearings,
                pendingUpdates,
            }
        }

        // CLERK
        if (isClerk) {

            const [pendingEntries, documentQueue, corrections] =
                await Promise.all([

                    prisma.cases_tbl.count({
                        where: {
                            station_id: Number(user.station_id),
                            case_stage: CaseStage.PENDING,
                        },
                    }),

                    prisma.attachment.count({
                        where: {
                            case: {
                                station_id: Number(user.station_id),
                            },
                            status: DocStatus.UNDER_REVIEW,
                        },
                    }),

                    prisma.cases_tbl.count({
                        where: {
                            station_id: Number(user.station_id),
                            case_stage: CaseStage.EDIT,
                        },
                    }),

                ])

            clerk = {
                pendingEntries,
                documentQueue,
                corrections,
            }
        }

        return NextResponse.json(
            safeJson({
                global: {
                    totalCases,
                    activeCases,
                    closedCases,
                    appeals,
                    exposure:
                        Number(exposureAgg._sum.amount_claimed || 0),

                    savings:
                        Number(savingsAgg._sum.saving || 0),

                    upcomingHearings: hearings,
                },

                hod,
                regional,
                officer,
                clerk,
            })
        )

    } catch (error) {

        console.error(error)

        return NextResponse.json(
            { error: "Failed to fetch dashboard" },
            { status: 500 }
        )
    }
}