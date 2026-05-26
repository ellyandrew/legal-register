import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"
import { diffCases } from "@/lib/diff/caseDiff"

export async function PUT(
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

    if (!session?.user?.id || !session?.user?.permissions?.length) {
      return NextResponse.json(
        { success: false , message: "User Unauthorized" },
        { status: 401 }
      )
    }

    if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)) {
      return NextResponse.json(
        { success: false , message: "Action declined" },
        { status: 403 }
      )
    }

    const { id, documentId } = await context.params

    const caseId = BigInt(id)
    const docId = BigInt(documentId)
    const userId = BigInt(session.user.id)

    const body = await req.json()

    const { title, category } = body

    if (!title || !category) {
      return NextResponse.json(
        {
          success: false, message: "Title and category are required",
        },
        { status: 400 }
      )
    }

    // existing case
    const existingCase = await prisma.cases_tbl.findUnique({
        where: { case_id: caseId },
      })

    if (!existingCase) {
      return NextResponse.json(
        {
          success: false, message: "Case not found",
        },
        { status: 404 }
      )
    }

    // existing document
    const oldDoc = await prisma.attachment.findUnique({
        where: {
          attachment_id: docId,
        },
      })

    if (!oldDoc) {
      return NextResponse.json(
        {
          success: false, message: "Document not found",
        },
        { status: 404 }
      )
    }

    const newData = {
      title: body.title,
      category: body.category,
    }

    const changes = diffCases(oldDoc, newData)

    if (!Object.keys(changes).length) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    // UPDATE
    const updated = await prisma.attachment.update({
        where: { attachment_id: docId},
        data: newData,
      })

    await logActivity({
      userId,
      action: "DOCUMENT_UPDATED",
      entity: "CASE",
      entityId: caseId,
      description: `Updated documents meta data`,
      meta: {
        changes,
      },
      req,
    })

    return NextResponse.json({
      success: true, message: "Document updated successfully",
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update document",
      },
      { status: 500 }
    )
  }
}