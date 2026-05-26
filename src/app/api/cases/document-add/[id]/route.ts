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

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const writtenFiles: string[] = []

  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || !session.user.permissions?.length) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    if (
      !hasPermission(
        session.user.permissions,
        PERMISSIONS.UPLOAD_DOCUMENT
      )
    ) {
      return NextResponse.json(
        { error: "Action declined" },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const caseId = BigInt(id)
    const userId = BigInt(session.user.id)

    const existingCase = await prisma.cases_tbl.findUnique({
      where: { case_id: caseId },
    })

    if (!existingCase) {
      return NextResponse.json(
        { error: "Case not found" },
        { status: 404 }
      )
    }

    const formData = await req.formData()

    const files = formData.getAll("files") as File[]

    const fileMeta = formData
      .getAll("meta")
      .map((m) => JSON.parse(m as string))

    if (!files.length) {
      return NextResponse.json(
        { error: "No files uploaded" },
        { status: 400 }
      )
    }

    if (files.length !== fileMeta.length) {
      return NextResponse.json(
        { error: "Invalid file metadata" },
        { status: 400 }
      )
    }

    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "cases"
    )

    await fs.promises.mkdir(uploadDir, {
      recursive: true,
    })

    const uploadedFiles = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const meta = fileMeta[i]

      const safeName = file.name.replace(
        /[^a-zA-Z0-9.-]/g,
        "_"
      )

      const storedName =
        `${Date.now()}-${safeName}`

      const filePath = path.join(
        uploadDir,
        storedName
      )

      const buffer = Buffer.from(
        await file.arrayBuffer()
      )

      await fs.promises.writeFile(
        filePath,
        buffer
      )

      writtenFiles.push(filePath)

      uploadedFiles.push({
        case_id: caseId,

        title:
          meta?.title?.trim() ||
          safeName.replace(/\.[^/.]+$/, ""),

        category:
          meta?.category?.trim() ||
          "GENERAL",

        fileName: file.name,
        fileUrl: `/uploads/cases/${storedName}`,
        file_type: file.type,
        file_size: BigInt(file.size),

        uploaded_by_id: userId,
      })
    }

    const created = await prisma.attachment.createMany({
      data: uploadedFiles,
    })

    await logActivity({
      userId,
      action: "UPLOAD_DOCUMENT",
      entity: EntityType.CASE,
      entityId: caseId,
      description: `Uploaded ${files.length} document(s) to case ${existingCase.case_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Documents uploaded successfully"
    })

  } catch (error) {
    console.error(error)

    // rollback physical files
    for (const file of writtenFiles) {
      if (fs.existsSync(file)) {
        await fs.promises.unlink(file)
      }
    }

    return NextResponse.json(
      {
        error: "Failed to upload documents",
      },
      { status: 500 }
    )
  }
}