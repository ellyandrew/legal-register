import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { EntityType } from "@prisma/client"

import { formatText } from "@/lib/helper/formatText"

export async function DELETE(
req: NextRequest,
    context: {
        params: Promise<{
            id: string
            advocateId: string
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

        if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)) {
            return NextResponse.json(
                { success: false, message: "Action declined" },
                { status: 403 }
            )
        }

        const { id } = await context.params
        const { advocateId } = await context.params

        const caseId = BigInt(id)
        const advocateIdBigInt = BigInt(advocateId)
        const userId = BigInt(session.user.id)

        const existingCase = await prisma.cases_tbl.findUnique({
            where: { case_id: caseId },
        })

        if (!existingCase) {
            return NextResponse.json(
                { success: false , message: "Case not found" },
                { status: 404 }
            )
        }

        const advocate = await prisma.advocate_tbl.findUnique({
            where: {
                advocate_id: advocateIdBigInt,
            },
        })

        if (!advocate) {
            return NextResponse.json(
                { success: false, message: "Advocate not found" },
                { status: 404 }
            )
        }
        await prisma.advocate_tbl.delete({
            where: {
                advocate_id: advocateIdBigInt,
            },
        })

        await logActivity({
              userId,
              action: "DELETED_ADVOCATE",
              entity: EntityType.CASE,
              entityId: caseId,
              description: `Deleted ${formatText(advocate?.name)} advocate of case ${existingCase.case_number}`,
              req,
            })

        return NextResponse.json({
           success: true , message: "Advocate deleted successfully",
        })

    } catch (error) {

        console.error(error)

        return NextResponse.json(
            { message: "Failed to delete advocate" },
            { status: 500 }
        )
    }
}