import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { authorizeCase, toBigInt } from "@/lib/helper/caseParties"
import { removeStoredFile } from "@/lib/helper/fileStorage"
import {
  DOCUMENT_CATEGORIES,
  isDocumentTypeForCategory,
} from "@/lib/constants/documents"

export const runtime = "nodejs"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; attachmentId: string }> }
) {
  try {
    const { id, attachmentId } = await params
    const auth = await authorizeCase(id)

    if (!auth.ok) {
      return auth.response
    }

    const attachment_id = toBigInt(attachmentId)

    if (!attachment_id) {
      return NextResponse.json(
        { success: false, message: "Invalid document" },
        { status: 400 }
      )
    }

    const body = await req.json()
    const title = String(body?.title ?? "").trim()
    const category = String(body?.category ?? "").trim()
    const documentType = String(body?.document_type ?? "").trim()
    const description = String(body?.description ?? "").trim()

    if (!title || title.length > 255) {
      return NextResponse.json(
        { success: false, message: "Title is required and must be 255 characters or fewer" },
        { status: 400 }
      )
    }

    if (!(DOCUMENT_CATEGORIES as readonly string[]).includes(category)) {
      return NextResponse.json(
        { success: false, message: "Select a valid document category" },
        { status: 400 }
      )
    }

    if (!isDocumentTypeForCategory(category, documentType)) {
      return NextResponse.json(
        {
          success: false,
          message: "Select a document type that belongs to the selected category",
        },
        { status: 400 }
      )
    }

    if (description.length > 191) {
      return NextResponse.json(
        { success: false, message: "Description must be 191 characters or fewer" },
        { status: 400 }
      )
    }

    const updated = await prisma.attachment.updateMany({
      where: { attachment_id, case_id: auth.case_id },
      data: {
        title,
        category,
        document_type: documentType,
        description: description || null,
      },
    })

    if (updated.count === 0) {
      return NextResponse.json(
        { success: false, message: "Document not found" },
        { status: 404 }
      )
    }

    await logActivity({
      userId: auth.actorId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE_DOCUMENT,
      entityId: attachment_id,
      description: `Updated document details for ${title} on case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({ success: true, message: "Document details updated" })
  } catch (error) {
    console.error("UPDATE DOCUMENT ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to update document details" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; attachmentId: string }> }
) {
  try {
    const { id, attachmentId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const attachment_id = toBigInt(attachmentId)

    if (!attachment_id) {
      return NextResponse.json(
        { success: false, message: "Invalid document" },
        { status: 400 }
      )
    }

    // the document must belong to this case
    const document = await prisma.attachment.findFirst({
      where: { attachment_id, case_id: auth.case_id },
      select: { title: true, fileName: true, fileUrl: true },
    })

    if (!document) {
      return NextResponse.json(
        { success: false, message: "Document not found" },
        { status: 404 }
      )
    }

    await prisma.attachment.delete({ where: { attachment_id } })

    // the row is gone, now remove the file (a missing file is not an error)
    await removeStoredFile(document.fileUrl)

    await logActivity({
      userId: auth.actorId,
      action: EventAction.DELETE,
      entity: EntityType.CASE,
      description: `Removed document ${document.title ?? document.fileName} from case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Document deleted",
    })
  } catch (error) {
    console.error("DELETE DOCUMENT ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
