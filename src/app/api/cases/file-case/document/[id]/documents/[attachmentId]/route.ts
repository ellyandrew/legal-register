import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { authorizeCase, toBigInt } from "@/lib/helper/caseParties"
import { removeStoredFile } from "@/lib/helper/fileStorage"

export const runtime = "nodejs"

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