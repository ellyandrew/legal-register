import fs from "fs"
import { Readable } from "stream"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { toBigInt } from "@/lib/helper/caseParties"
import { getCaseAccess } from "@/lib/helper/caseAccess"
import { resolveStoredPath } from "@/lib/helper/fileStorage"

// app/api/cases/[id]/documents/[attachmentId]/download/route.ts

export const runtime = "nodejs"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; attachmentId: string }> }
) {
  try {
    const { id, attachmentId } = await params

    const auth = await getCaseAccess(id, "view")

    if (!auth.ok) return auth.response

    const attachment_id = toBigInt(attachmentId)

    if (!attachment_id) {
      return NextResponse.json(
        { success: false, message: "Invalid document" },
        { status: 400 }
      )
    }

    // the case must be the user's own and the document must belong to it
    const attachment = await prisma.attachment.findFirst({
      where: { attachment_id, case_id: auth.case_id },
      select: { fileName: true, fileUrl: true, file_type: true },
    })

    if (!attachment) {
      return NextResponse.json(
        { success: false, message: "Document not found" },
        { status: 404 }
      )
    }

    const filePath = resolveStoredPath(attachment.fileUrl)

    const stat = filePath
      ? await fs.promises.stat(filePath).catch(() => null)
      : null

    if (!filePath || !stat) {
      return NextResponse.json(
        { success: false, message: "The file is missing on the server" },
        { status: 404 }
      )
    }

    const type = attachment.file_type || "application/octet-stream"

    const forceDownload = req.nextUrl.searchParams.get("download") === "1"

    // only PDFs and images are shown in the browser
    const inline =
      !forceDownload && (type === "application/pdf" || type.startsWith("image/"))

    const asciiName = attachment.fileName
      .replace(/[^\x20-\x7e]/g, "_")
      .replace(/["\\]/g, "")

    const stream = Readable.toWeb(
      fs.createReadStream(filePath)
    ) as unknown as ReadableStream

    return new NextResponse(stream, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(stat.size),
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    })
  } catch (error) {
    console.error("DOWNLOAD DOCUMENT ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to open document" },
      { status: 500 }
    )
  }
}