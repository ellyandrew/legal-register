import fs from "fs"
import path from "path"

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
            documentId: string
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

        if (
            !hasPermission(
                session.user.permissions,
                PERMISSIONS.DELETE_DOCUMENT
            )
        ) {
            return NextResponse.json(
                { success: false, message: "Action declined" },
                { status: 403 }
            )
        }

        const { id } = await context.params
        const { documentId } = await context.params

        const caseId = BigInt(id)
        const docId = BigInt(documentId)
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

        const doc = await prisma.attachment.findUnique({
            where: {
                attachment_id: docId,
            },
        })

        if (!doc) {
            return NextResponse.json(
                { success: false, message: "Document not found" },
                { status: 404 }
            )
        }

        if (!doc.category || !doc.title) {
            return NextResponse.json(
                { success: false, message: "Document not found" },
                { status: 404 }
            )
        }

        const filePath = path.join(
            process.cwd(),
            "public",
            doc.fileUrl
        )

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
        }

        await prisma.attachment.delete({
            where: {
                attachment_id: docId,
            },
        })

        await logActivity({
              userId,
              action: "DELETED_DOCUMENT",
              entity: EntityType.CASE,
              entityId: caseId,
              description: `Deleted ${formatText(doc?.category)} ${formatText(doc?.title)} document of case ${existingCase.case_number}`,
              req,
            })

        return NextResponse.json({
            message: "Document deleted successfully",
        })

    } catch (error) {

        console.error(error)

        return NextResponse.json(
            { message: "Failed to delete document" },
            { status: 500 }
        )
    }
}