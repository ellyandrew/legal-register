import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { EventAction, EntityType } from "@/lib/constants/activity"

import { formatText } from "@/lib/helper/formatText"

export async function DELETE(
req: NextRequest,
    context: {
        params: Promise<{
            id: string
            hearingId: string
        }>
    }
) {

    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id || !session.user.permissions?.length) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!hasPermission(session.user.permissions, PERMISSIONS.DELETE_HEARING)) {
            return NextResponse.json(
                { success: false, message: "Action declined" },
                { status: 403 }
            )
        }

        const { id } = await context.params
        const { hearingId } = await context.params

        const caseId = id
        const hearingIdBigInt = BigInt(hearingId)
        const userId = BigInt(session.user.id)

        const existingCase = await prisma.cases_tbl.findUnique({
            where: { public_id: caseId },
        })

        if (!existingCase) {
            return NextResponse.json(
                { success: false , message: "Case not found" },
                { status: 404 }
            )
        }

        const hearing = await prisma.hearing_tbl.findUnique({
            where: {
                hearing_id: hearingIdBigInt,
            },
        })

        if (!hearing) {
            return NextResponse.json(
                { success: false, message: "Hearing not found" },
                { status: 404 }
            )
        }
        await prisma.hearing_tbl.delete({
            where: {
                hearing_id: hearingIdBigInt,
            },
        })

        await logActivity({
              userId,
              action: EventAction.DELETE,
              entity: EntityType.HEARING,
              entityId: hearingIdBigInt,
              description: `Deleted ${new Date(hearing?.hearing_date).toLocaleDateString()} hearing of case ${existingCase.case_number}`,
              req,
            })

        return NextResponse.json({
           success: true , message: "Hearing deleted successfully",
        })

    } catch (error) {

        console.error(error)

        return NextResponse.json(
            { message: "Failed to delete hearing" },
            { status: 500 }
        )
    }
}