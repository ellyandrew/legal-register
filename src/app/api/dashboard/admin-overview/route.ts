import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"
import { safeJson } from "@/lib/json"
import {
    CaseStatus,
    CaseStage,
} from "@prisma/client"

export async function GET(req: NextRequest) {
    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const activeCases = await prisma.cases_tbl.count({
            where: {
                case_stage: {
                    not: CaseStage.CLOSED,
                },
            },
        })

        const upcomingHearings = await prisma.hearing_tbl.count({
            where: {
                hearing_date: {
                    gte: new Date(),
                },
            },
        })

        const financials = await prisma.caseFinancial.aggregate({
            _sum: {
                amount_claimed: true,
                saving: true,
            },
        })

        const [activeHearing, awaitingJudgment, appeals, closedCases,] = await Promise.all([

            prisma.cases_tbl.count({
                where: {
                    status: CaseStatus.ACTIVE_HEARING,
                },
            }),

            prisma.cases_tbl.count({
                where: {
                    status: CaseStatus.ACTIVE_AWAITING_JUDGMENT,
                },
            }),

            prisma.cases_tbl.count({
                where: {
                    status: CaseStatus.APPEAL_FILED,
                },
            }),

            prisma.cases_tbl.count({
                where: {
                    case_stage: CaseStage.CLOSED,
                },
            }),

        ])

        const hearings = await prisma.hearing_tbl.findMany({
            where: {
                hearing_date: {
                    gte: new Date(),
                },
            },

            include: {
                case: {
                    include: {
                        station: true,
                    },
                },
            },

            orderBy: {
                hearing_date: "asc",
            },

            take: 5,
        })

        // Recent activities
        const logs = await prisma.event_log_tbl.findMany({
            orderBy: {
                createdAt: "desc",
            },

            take: 10,

            include: {
                user: {
                    select: {
                        full_name: true,
                    },
                },
            },
        })

        return NextResponse.json(
            safeJson({
            stats: {
                activeCases,
                hearings: upcomingHearings,

                exposure:
                    Number(financials._sum.amount_claimed || 0),

                savings:
                    Number(financials._sum.saving || 0),

                activeHearing,
                awaitingJudgment,
                appeals,
                closedCases,
            },

            hearings: hearings.map((item) => ({
                id: item.hearing_id,
                caseNumber: item.case?.case_number,
                claimant: item.case?.primary_party,
                station: item.case?.station?.station_name,
                date: item.hearing_date,
            })),

            logs,
        })
    )

    } catch (error) {

        console.error("DASHBOARD OVERVIEW ERROR:", error)

        return NextResponse.json(
            {
                error: "Failed to fetch dashboard overview",
            },
            {
                status: 500,
            }
        )
    }
}