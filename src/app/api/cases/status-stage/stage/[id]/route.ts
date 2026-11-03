import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { diffCases } from "@/lib/diff/caseDiff"

import { EventAction, EntityType } from "@/lib/constants/activity"

import { formatText } from "@/lib/helper/formatText"

export async function PUT(
    req: NextRequest,
    context: {
        params: Promise<{
            id: string
        }>
    }
) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.id || !session?.user?.permissions?.length) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized",
                },
                { status: 401 }
            )
        }

        if (
            !hasPermission(
                session.user.permissions,
                PERMISSIONS.UPDATE_COURT_OUTCOME
            )
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Action declined",
                },
                { status: 403 }
            )
        }

        const { id } = await context.params

        const caseId = id
        const userId = BigInt(session.user.id)
        const body = await req.json()
        const newStage = body.stage

        const existing = await prisma.cases_tbl.findUnique({
            where: {
                public_id: caseId,
            },
            select: {
                case_id: true,
                case_stage: true,
                status: true,
            },
        })

        if (!existing) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Case record not found",
                },
                { status: 404 }
            )
        }

        const newData = { stage: newStage }

        const changes = diffCases(
            existing,
            newData
        )

        if (!Object.keys(changes).length) {
            return NextResponse.json({
                success: true, message: "No changes detected",
            })
        }

        let nextStatus = existing.status

        const isReopening = existing.case_stage === "CLOSED" && newStage !== "CLOSED"

        const isReopenStage = newStage === "REOPEN"

        const isFiledStage = newStage === "FILED"

        if (isReopening || isReopenStage) {
            nextStatus = "ACTIVE_HEARING"
        }

        if (isFiledStage) {
            nextStatus = "ACTIVE_PRE_TRIAL"
        }

        await prisma.$transaction(async (tx) => {
            await tx.cases_tbl.update({
                where: { case_id: existing.case_id },
                data: {
                    case_stage: newStage,
                    status: nextStatus,
                },
            })
            if (newStage === "FILED") {
                await tx.attachment.updateMany({
                    where: {
                        case_id: existing.case_id,
                    },
                    data: {
                        status: "FILED",
                    },
                })
            }
        })

        await logActivity({
            userId,
            action: EventAction.UPDATE,
            entity: EntityType.CASE,
            entityId: existing.case_id,
            description:
                isReopening
                    ? "Case reopened"
                    : isFiledStage
                        ? "Case filed for trial"
                        : `Updated case stage to ${formatText(newStage)}`,
            meta: {
                changes,
            },
            req,
        })

        return NextResponse.json({
            success: true,
            message:
                "Stage updated successfully",
        })
    } catch (error) {
        console.error(
            "UPDATE STAGE ERROR:",
            error
        )

        return NextResponse.json(
            {
                success: false,
                message:
                    "Failed to update stage",
            },
            { status: 500 }
        )
    }
}