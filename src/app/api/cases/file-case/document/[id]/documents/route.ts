import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { authorizeCase } from "@/lib/helper/caseParties"
import {
  DOCUMENT_CATEGORIES,
  isDocumentTypeForCategory,
  DOCUMENT_MIME_TYPES,
  MAX_DOCUMENT_MB,
  MAX_FILES_PER_UPLOAD,
} from "@/lib/constants/documents"
import {
  displayName,
  matchesSignature,
  removeStoredFile,
  saveStoredFile,
} from "@/lib/helper/fileStorage"

export const runtime = "nodejs"

type FieldError = {
  index: number
  field: "title" | "category" | "documentType" | "description" | "file"
  message: string
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id, "view")

    if (!auth.ok) return auth.response

    const documents = await prisma.attachment.findMany({
      where: { case_id: auth.case_id },
      orderBy: { uploadedAt: "asc" },
      select: {
        attachment_id: true,
        title: true,
        fileName: true,
        category: true,
        document_type: true,
        description: true,
        file_type: true,
        file_size: true,
        status: true,
        uploadedAt: true,
      },
    })

    // BigInt values become plain JSON values
    return NextResponse.json({
      success: true,
      data: documents.map((d) => ({
        ...d,
        attachment_id: d.attachment_id.toString(),
        file_size: d.file_size === null ? null : Number(d.file_size),
      })),
    })
  } catch (error) {
    console.error("FETCH DOCUMENTS ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to fetch documents" },
      { status: 500 }
    )
  }
}

// multipart body: one "files" entry per file, and a matching metadata entry.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const savedKeys: string[] = []

  try {
    const { id } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    const formData = await req.formData()

    const files = formData
      .getAll("files")
      .filter((f): f is File => f instanceof File)

    const metas = formData.getAll("meta").map((m) => {
      try {
        return JSON.parse(String(m))
      } catch {
        return {}
      }
    })

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, message: "No files selected" },
        { status: 400 }
      )
    }

    if (files.length > MAX_FILES_PER_UPLOAD) {
      return NextResponse.json(
        {
          success: false,
          message: `Upload at most ${MAX_FILES_PER_UPLOAD} files at a time`,
        },
        { status: 400 }
      )
    }

    if (metas.length !== files.length) {
      return NextResponse.json(
        { success: false, message: "Document details are missing" },
        { status: 400 }
      )
    }

    // Check every file first. Nothing is saved unless all of them are fine.
    const errors: FieldError[] = []
    const prepared: {
      file: File
      buffer: Buffer
      title: string
      category: string
      documentType: string
      description: string | null
      key?: string
    }[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const title = String(metas[i]?.title ?? "").trim()
      const category = String(metas[i]?.category ?? "").trim()
      const documentType = String(metas[i]?.documentType ?? "").trim()
      const description = String(metas[i]?.description ?? "").trim() || null

      if (!title) {
        errors.push({ index: i, field: "title", message: "Title is required" })
      } else if (title.length > 255) {
        errors.push({ index: i, field: "title", message: "Title is too long" })
      }

      if (!(DOCUMENT_CATEGORIES as readonly string[]).includes(category)) {
        errors.push({ index: i, field: "category", message: "Select a valid category" })
      }

      if (!isDocumentTypeForCategory(category, documentType)) {
        errors.push({
          index: i,
          field: "documentType",
          message: "Select a document type that belongs to the selected category",
        })
      }

      if (description && description.length > 191) {
        errors.push({ index: i, field: "description", message: "Description must be 191 characters or fewer" })
      }

      if (!DOCUMENT_MIME_TYPES.includes(file.type)) {
        errors.push({ index: i, field: "file", message: "Unsupported file type" })
        continue
      }

      if (file.size === 0) {
        errors.push({ index: i, field: "file", message: "File is empty" })
        continue
      }

      if (file.size > MAX_DOCUMENT_MB * 1024 * 1024) {
        errors.push({
          index: i,
          field: "file",
          message: `Exceeds the ${MAX_DOCUMENT_MB}MB limit`,
        })
        continue
      }

      const buffer = Buffer.from(await file.arrayBuffer())

      if (!matchesSignature(file.type, buffer)) {
        errors.push({
          index: i,
          field: "file",
          message: "The file content does not match its type",
        })
        continue
      }

      prepared.push({ file, buffer, title, category, documentType, description })
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { success: false, message: "Some files need attention", errors },
        { status: 400 }
      )
    }

    // Save the files, then the rows. If anything fails, remove what was saved.
    for (const item of prepared) {
      item.key = await saveStoredFile(id, item.file.type, item.buffer)
      savedKeys.push(item.key)
    }

    await prisma.attachment.createMany({
      data: prepared.map((item) => ({
        case_id: auth.case_id,
        title: item.title,
        fileName: displayName(item.file.name),
        fileUrl: item.key!,
        category: item.category,
        document_type: item.documentType,
        description: item.description,
        file_type: item.file.type,
        file_size: BigInt(item.file.size),
        uploaded_by_id: auth.actorId,
      })),
    })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Uploaded ${prepared.length} document${prepared.length === 1 ? "" : "s"} to case ${auth.reference_number}: ${prepared.map((p) => p.title).join(", ")}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: `${prepared.length} document${prepared.length === 1 ? "" : "s"} uploaded`,
    })
  } catch (error) {
    await Promise.all(savedKeys.map((key) => removeStoredFile(key)))

    console.error("UPLOAD DOCUMENTS ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
