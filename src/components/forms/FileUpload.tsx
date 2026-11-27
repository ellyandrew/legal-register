"use client"

import {
  useState,
  DragEvent,
  ChangeEvent,
  useMemo,
} from "react"

import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileArchive,
  Trash2,
  AlertCircle,
  CheckCircle2,
  FileBadge,
} from "lucide-react"
import { formatText } from "@/lib/helper/formatText"
import {
  DOCUMENT_CATEGORIES,
  getDocumentTypesForCategory,
} from "@/lib/constants/documents"

export type UploadItem = {
  file: File
  title: string
  category: string
  documentType?: string
  description?: string
  error?: {
    title?: string
    file?: string
    category?: string
    documentType?: string
    description?: string
  }
}

type FileUploadProps = {
  files: UploadItem[]
  setFiles: (files: UploadItem[]) => void
  error?: string
  maxSizeMB?: number
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  "image/png",
  "image/jpeg",

  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

  "application/zip",
]

export default function FileUpload({
  files,
  setFiles,
  error,
  maxSizeMB = 10,
}: FileUploadProps) {

  const [dragActive, setDragActive] = useState(false)

  const [localError, setLocalError] = useState("")

  const maxSizeBytes = maxSizeMB * 1024 * 1024

  /* ================= FORMAT FILE SIZE ================= */

  const formatBytes = (bytes: number) => {

    if (bytes === 0) return "0 Bytes"

    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]

    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat(
      (bytes / Math.pow(k, i)).toFixed(2)
    ) + " " + sizes[i]
  }

  /* ================= FILE ICON ================= */

  const getFileIcon = (file: File) => {

    const type = file.type

    if (type.includes("pdf")) {
      return <FileBadge size={18} className="text-red-600" />
    }

    if (type.includes("word")) {
      return <FileText size={18} className="text-blue-600" />
    }

    if (
      type.includes("sheet") ||
      type.includes("excel")
    ) {
      return (
        <FileSpreadsheet
          size={18}
          className="text-green-600"
        />
      )
    }

    if (type.includes("image")) {
      return (
        <FileImage
          size={18}
          className="text-purple-600"
        />
      )
    }

    if (type.includes("zip")) {
      return (
        <FileArchive
          size={18}
          className="text-amber-600"
        />
      )
    }

    return (
      <FileText
        size={18}
        className="text-gray-600"
      />
    )
  }

  /* ================= VALIDATE ================= */

  const validateFile = (file: File) => {

    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `Unsupported file type: ${file.name}`
    }

    if (file.size > maxSizeBytes) {
      return `${file.name} exceeds ${maxSizeMB}MB limit`
    }

    return null
  }

  /* ================= PROCESS ================= */

  const processFiles = (incomingFiles: File[]) => {

    setLocalError("")

    const existingNames = new Set(
      files.map(f => f.file.name)
    )

    const validated: UploadItem[] = []

    for (const file of incomingFiles) {

      const validationError = validateFile(file)

      if (validationError) {
        setLocalError(validationError)
        continue
      }

      if (existingNames.has(file.name)) {
        continue
      }

      validated.push({
        file,
        title: file.name.replace(/\.[^/.]+$/, ""),
        category: "GENERAL",
        documentType: getDocumentTypesForCategory("GENERAL")[0] || "",
        description: "",
      })
    }

    setFiles([
      ...files,
      ...validated,
    ])
  }

  /* ================= DROP ================= */

  const handleDrop = (
    e: DragEvent<HTMLDivElement>
  ) => {

    e.preventDefault()

    setDragActive(false)

    processFiles(
      Array.from(e.dataTransfer.files)
    )
  }

  /* ================= INPUT ================= */

  const handleChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {

    if (!e.target.files) return

    processFiles(
      Array.from(e.target.files)
    )
  }

  /* ================= REMOVE ================= */

  const removeFile = (index: number) => {

    setFiles(
      files.filter((_, i) => i !== index)
    )
  }

  /* ================= UPDATE ================= */

  const updateItem = (
    index: number,
    key: keyof UploadItem,
    value: string
  ) => {

    const updated = [...files]

    updated[index] = {
      ...updated[index],
      [key]: value,

      error: {
        ...updated[index].error,
        [key]: undefined,
      },
    }

    setFiles(updated)
  }

  const updateCategory = (index: number, category: string) => {
    const documentTypes = getDocumentTypesForCategory(category)
    const updated = [...files]

    updated[index] = {
      ...updated[index],
      category,
      documentType: documentTypes[0] ?? "",
      error: {
        ...updated[index].error,
        category: undefined,
        documentType: undefined,
      },
    }

    setFiles(updated)
  }

  /* ================= TOTAL SIZE ================= */

  const totalSize = useMemo(() => {
    return files.reduce(
      (acc, item) => acc + item.file.size,
      0
    )
  }, [files])

  return (
    <div className="space-y-4">

      {/* DROP AREA */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() =>
          setDragActive(false)
        }
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-2xl p-10 transition
          ${dragActive
            ? "border-[#546512] bg-[#f7f9ee]"
            : "border-gray-300 bg-white hover:border-[#546512]"
          }
        `}
      >

        <div className="flex flex-col items-center text-center">

          <div
            className={`
              w-16 h-16 rounded-2xl flex items-center justify-center mb-4
              ${dragActive
                ? "bg-[#546512] text-white"
                : "bg-[#546512]/10 text-[#546512]"
              }
            `}
          >
            <UploadCloud size={30} />
          </div>

          <h3 className="text-base font-semibold text-gray-800">
            Drag & drop files here or browse to upload
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Upload pleadings, affidavits,
            judgments, evidence and legal
            records
          </p>

          <input
            type="file"
            multiple
            hidden
            id="fileUpload"
            onChange={handleChange}
          />

          <label
            htmlFor="fileUpload"
            className="mt-5 inline-flex items-center gap-2 bg-[#546512] hover:bg-[#46530f] text-white px-5 py-2.5 rounded-xl cursor-pointer"
          >
            <UploadCloud size={18} />
            Browse Files
          </label>

          <p className="text-xs text-gray-400 mt-4">
            Maximum file size:
            {" "}
            {maxSizeMB}
            MB per file
          </p>

        </div>

      </div>

      {/* ERROR */}
      {(error || localError) && (
        <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">

          <AlertCircle size={16} />

          <span>
            {error || localError}
          </span>

        </div>
      )}

      {/* SUMMARY */}
      {files.length > 0 && (
        <div className="flex justify-between border rounded-xl px-4 py-3 bg-[#fafaf7]">

          <div className="flex items-center gap-2 text-sm">

            <CheckCircle2
              size={16}
              className="text-green-600"
            />

            <span>
              {files.length} file(s)
              selected
            </span>

          </div>

          <span className="text-xs text-gray-500">
            Total:
            {" "}
            {formatBytes(totalSize)}
          </span>

        </div>
      )}

      {/* FILE LIST */}
      {files.length > 0 && (

        <div className="border rounded-2xl overflow-hidden">

          <div className="bg-[#f8f8f3] border-b px-5 py-3">

            <h3 className="font-medium text-gray-800">
              Uploaded Documents
            </h3>

          </div>

          <div className="divide-y">

            {files.map((item, index) => (

              <div
                key={`${item.file.name}-${index}`}
                className="px-5 py-5 space-y-4 hover:bg-gray-50"
              >

                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-4">

                    <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center">

                      {getFileIcon(item.file)}

                    </div>

                    <div>

                      <p className="text-sm font-medium">
                        {item.file.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {formatBytes(
                          item.file.size
                        )}
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeFile(index)
                    }
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-red-500 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

                <div className="grid md:grid-cols-2 gap-4">

                  <div className="flex flex-col">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateItem(
                          index,
                          "title",
                          e.target.value
                        )
                      }
                      placeholder="Document title"
                      className={`w-full rounded-lg border py-2 text-sm bg-white focus:outline-none focus:ring-2 px-4
                    ${item.error?.title
                          ? "border-red-400 focus:ring-red-400"
                          : "border-gray-300 focus:ring-[#546512]"
                        }`}
                    />
                    {item.error?.title && (
                      <p className="text-xs text-red-600 mt-1">
                        {item.error.title}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col">
                    <label className="mb-1 text-xs font-medium text-gray-600">
                      Document category
                    </label>
                    <select
                      value={item.category}
                      onChange={(e) => updateCategory(index, e.target.value)}
                      className={`w-full rounded-lg border px-4 py-2 text-sm focus:outline-none focus:ring-2 ${item.error?.category
                        ? "border-red-400 focus:ring-red-400"
                        : "border-gray-300 focus:ring-[#546512]"
                      }`}
                    >
                      {DOCUMENT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {formatText(category)}
                        </option>
                      ))}
                    </select>
                    {item.error?.category && (
                      <p className="mt-1 text-xs text-red-600">
                        {item.error.category}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <label className="mb-1 text-xs font-medium text-gray-600">
                      Document type
                    </label>
                    <select
                      value={item.documentType || getDocumentTypesForCategory(item.category)[0] || ""}
                      onChange={(e) =>
                        updateItem(index, "documentType", e.target.value)
                      }
                      disabled={getDocumentTypesForCategory(item.category).length === 0}
                      className={`w-full rounded-lg border px-4 py-2 text-sm focus:outline-none focus:ring-2 ${item.error?.documentType
                        ? "border-red-400 focus:ring-red-400"
                        : "border-gray-300 focus:ring-[#546512]"
                      }`}
                    >
                      {getDocumentTypesForCategory(item.category).map((type) => (
                        <option key={type} value={type}>
                          {formatText(type)}
                        </option>
                      ))}
                    </select>
                    {item.error?.documentType && (
                      <p className="mt-1 text-xs text-red-600">
                        {item.error.documentType}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col md:col-span-2">
                    <label className="mb-1 text-xs font-medium text-gray-600">
                      Description
                    </label>
                    <textarea
                      value={item.description || ""}
                      onChange={(e) =>
                        updateItem(index, "description", e.target.value)
                      }
                      rows={2}
                      maxLength={191}
                      placeholder="Add a short description (optional)"
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#546512]"
                    />
                    {item.error?.description && (
                      <p className="mt-1 text-xs text-red-600">
                        {item.error.description}
                      </p>
                    )}
                  </div>

                </div>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>
  )
}
