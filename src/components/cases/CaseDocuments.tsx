"use client"

import { useState } from "react"

import {
  FileText,
  Upload,
  Download,
  Trash2,
  Eye,
  Search,
  FolderOpen,
  FileBadge,
  ImageIcon,
  FileArchive,
  FileSpreadsheet,
  File,
  Pencil,
  CalendarClock,
  HardDrive,
  UploadCloud, X,
} from "lucide-react"

import { formatTimelineTime } from "@/lib/helper/formatTimelineTime"
import FileUpload from "../forms/FileUpload"
import ConfirmModal from "../ui/ConfirmModal"
import { formatText } from "@/lib/helper/formatText"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"


const CATEGORIES = [
  "GENERAL",
  "PLEADING",
  "AFFIDAVIT",
  "EVIDENCE",
  "JUDGMENT",
  "CORRESPONDENCE",
  "CONTRACT",
]

type CaseDocument = {
  attachment_id: number
  title: string
  fileName: string
  fileUrl: string
  file_size?: number
  file_type?: string
  category?: string
  status?: string
  uploadedBy?: {
    full_name: string
  }
  uploadedAt: string
}

type UploadFile = {
  file: File
  title: string
  category: string
  error?: {
    title?: string
    file?: string
    category?: string
  }
}

type EditErrors = {
  title?: string
  category?: string
}

type EditForm = {
  title: string
  category: string
}

type Props = {
  documents: CaseDocument[]
  onUpload: (files: UploadFile[]) => Promise<void>
  onDelete: (id: number) => Promise<void>
  onUpdate: (
    id: number,
    data: {
      title: string
      category: string
    }
  ) => Promise<void>
}

export default function CaseDocuments({
  documents,
  onUpload,
  onDelete,
  onUpdate
}: Props) {
  const { can } = usePermissions()
  const [openUpload, setOpenUpload] = useState(false)
  const [files, setFiles] = useState<
    {
      file: File
      title: string
      category: string
    }[]
  >([])

  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState("")

  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  const [editErrors, setEditErrors] = useState<EditErrors>({})
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<EditForm>({
    title: "",
    category: "",
  })

  const filtered = documents.filter((doc) =>
    `${doc.title || ""} ${doc.fileName || ""} ${doc.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const totalSize = documents.reduce(
    (acc, item) => acc + Number(item.file_size || 0),
    0
  )

  const validateFiles = () => {
    let valid = true

    const updated = files.map((item) => {
      const error: any = {}

      if (!item.title.trim()) {
        error.title = "Title is required"
        valid = false
      }

      if (!item.category) {
        error.category =
          "Category is required"
        valid = false
      }

      return {
        ...item,
        error,
      }
    })

    setFiles(updated)

    return valid
  }

  const validateMeta = () => {
    const errors: EditErrors = {}

    if (!editForm.title.trim()) {
      errors.title = "Title is required"
    }

    if (!editForm.category) {
      errors.category = "Category is required"
    }

    setEditErrors(errors)

    return Object.keys(errors).length === 0
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Case Documents
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage pleadings, judgments, affidavits, evidence and legal records
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {!openUpload ? (
              can(PERMISSIONS.UPLOAD_DOCUMENT) && (
              <button
                onClick={() =>
                  setOpenUpload(true)
                }
                className="h-11 px-5 rounded-xl bg-[#546512] text-white flex items-center gap-2 cursor-pointer"
              >
                <UploadCloud size={18} />
                Add Document
              </button>
              )
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setOpenUpload(false)
                    setFiles([])
                  }}
                  className="h-11 px-5 rounded-xl border flex items-center gap-2 cursor-pointer"
                >
                  <X size={18} />
                  Cancel
                </button>

                {files.length > 0 && (
                  <button
                    onClick={async () => {
                      if (!validateFiles()) return
                      try {
                        setLoading(true)
                        await onUpload(files)
                        setFiles([])
                        setOpenUpload(false)
                      } finally {
                        setLoading(false)
                      }
                    }}
                    disabled={loading}
                    className="h-11 px-5 rounded-2xl bg-[#546512] text-white cursor-pointer hover:bg-[#43500e] transition flex items-center gap-2 disabled:opacity-50"
                  >
                    <Upload size={18} />

                    {loading ? "Uploading..." : `Upload (${files.length})`}

                  </button>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <SummaryCard
          title="Total Documents"
          value={documents.length}
          icon={FileText}
          color="blue"
        />

        <SummaryCard
          title="Storage Used"
          value={formatSize(totalSize)}
          icon={HardDrive}
          color="green"
        />

        <SummaryCard
          title="Latest Upload"
          value={
            documents[0]
              ? formatTimelineTime(documents[0].uploadedAt)
              : "-"
          }
          icon={CalendarClock}
          color="orange"
        />
      </div>

      {/* DOCUMENT CENTER */}
      {!openUpload && (
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200 bg-[#fafbf7]">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="relative w-full lg:max-w-md">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Search documents..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-11 rounded-2xl border border-gray-300 bg-white pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
                />

              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FolderOpen size={16} />
                {filtered.length} document(s)
              </div>
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-6">

            {filtered.length === 0 ? (

              <div className="border border-dashed border-gray-300 rounded-3xl py-20 text-center">

                <FileText
                  size={52}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-5 text-lg font-semibold text-gray-800">
                  No documents found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Upload legal documents, pleadings, evidence and judgments
                </p>

              </div>

            ) : (

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                {filtered.map((doc) => {

                  const FileIcon = getFileIcon(doc.file_type)

                  return (
                    <div
                      key={doc.attachment_id}
                      className="group border border-gray-200 rounded-3xl p-5 hover:border-[#546512]/30 hover:shadow-md transition"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center shrink-0">
                          <FileIcon
                            size={26}
                            className="text-[#546512]"
                          />
                        </div>

                        {/* edit details */}
                        {editingId === doc.attachment_id ? (
                          <div className="space-y-3 w-full">

                            <input
                              value={editForm.title ?? ""}
                              placeholder="Add document title"
                              onChange={(e) => {
                                setEditForm(prev => ({
                                  ...prev,
                                  title: e.target.value
                                }))

                                setEditErrors(prev => ({
                                  ...prev,
                                  title: undefined
                                }))
                              }}
                              className={`w-full rounded-lg border py-2 text-sm bg-white focus:outline-none focus:ring-2 px-4
                              ${editErrors?.title
                                  ? "border-red-400 focus:ring-red-400"
                                  : "border-gray-300 focus:ring-[#546512]"
                                }`}
                            />
                            {editErrors?.title && (
                              <p className="text-xs text-red-600 mt-1">
                                {editErrors.title}
                              </p>
                            )}

                            <select
                              value={editForm.category ?? ""}
                              onChange={(e) => {
                                setEditForm(prev => ({
                                  ...prev,
                                  category: e.target.value
                                }))

                                setEditErrors(prev => ({
                                  ...prev,
                                  title: undefined
                                }))
                              }}
                              className="w-full rounded-lg border py-2 text-sm bg-white focus:outline-none focus:ring-2 px-4 border-gray-300 focus:ring-[#546512]"
                            >
                              {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>
                                  {formatText(cat)}
                                </option>
                              ))}
                            </select>

                            <div className="flex gap-2">

                              <button
                                onClick={() => setEditingId(null)}
                                className="h-9 px-3 border rounded-lg text-sm cursor-pointer"
                              >
                                Cancel
                              </button>

                              <button
                                disabled={loading}
                                onClick={async () => {
                                  try {
                                    setLoading(true)
                                    if (!validateMeta()) return
                                    await onUpdate(doc.attachment_id, editForm)
                                  } finally {
                                    setEditingId(null)
                                    setLoading(false)
                                  }
                                }}
                                className="h-9 px-3 bg-[#546512] text-white rounded-lg text-sm cursor-pointer"
                              >
                                {loading ? "Saving..." : "Save"}
                              </button>

                            </div>
                          </div>
                        ) : (

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="font-semibold text-gray-900 truncate">
                                  {doc.title}
                                </h3>
                                <p className="text-sm text-gray-500 truncate mt-1">
                                  {formatText(doc.status)}
                                </p>
                              </div>
                              <span className="shrink-0 px-3 py-1 rounded-full text-xs font-medium bg-[#546512]/10 text-[#546512]">
                                {doc.category || "General"}
                              </span>
                            </div>

                            {/* META */}
                            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">

                              <MetaItem
                                label="Uploaded"
                                value={new Date(doc.uploadedAt).toLocaleDateString()}
                              />

                              <MetaItem
                                label="File Size"
                                value={formatSize(doc.file_size || 0)}
                              />
                              <MetaItem
                                label="Type"
                                value={doc.file_type || "-"}
                              />
                              <MetaItem
                                label="By"
                                value={doc.uploadedBy?.full_name || "-"}
                              />
                            </div>

                            {/* ACTIONS */}
                            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
                            {can(PERMISSIONS.UPDATE_CASE) && (
                              <button
                                onClick={() => {
                                  setEditingId(doc.attachment_id)
                                  setEditForm({
                                    title: doc.title,
                                    category: doc.category || "GENERAL",
                                  })
                                }}
                                className="h-10 px-4 rounded-xl border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2 text-sm cursor-pointer"
                              >
                                <Pencil size={16} />
                                Edit
                              </button>
                            )}

                            {can(PERMISSIONS.VIEW_DOCUMENT) && (
                              <a
                                href={doc.fileUrl}
                                target="_blank"
                                className="h-10 px-4 rounded-xl border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2 text-sm"
                              >
                                <Eye size={16} />
                                Preview
                              </a>
                            )}

                              <a
                                href={doc.fileUrl}
                                download
                                className="h-10 px-4 rounded-xl border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2 text-sm"
                              >
                                <Download size={16} />
                                Download
                              </a>

                            {can(PERMISSIONS.DELETE_DOCUMENT) && (
                              <button
                                onClick={() => setConfirmDelete(doc.attachment_id)}
                                className="h-10 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition flex items-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            )}
                            </div>
                          </div>

                        )}

                      </div>
                    </div>
                  )
                })}

              </div>

            )}
          </div>
        </div>
      )}

      {/* Delete Document */}
      <ConfirmModal
        open={!!confirmDelete}
        onClose={() =>
          setConfirmDelete(null)
        }
        title="Delete Document"
        description="This document will be permanently deleted. This action cannot be undone."
        loading={!!deletingId}
        variant="danger"
        onConfirm={async () => {
          if (!confirmDelete) return

          try {
            setDeletingId(confirmDelete)
            await onDelete(confirmDelete)
            setConfirmDelete(null)
          } finally {
            setDeletingId(null)
          }
        }}
      />

      {/* Add documents */}
      {openUpload && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4 bg-[#f8f8f3]">
            <h2 className="font-semibold text-gray-800">
              Add Documents
            </h2>
          </div>
          <div className="p-6">
            <FileUpload
              files={files}
              setFiles={setFiles}
            />
          </div>
        </div>
      )}

    </div>
  )
}




/* ================= SUMMARY CARD ================= */

function SummaryCard({
  title,
  value,
  icon: Icon,
  color,
}: any) {

  const colors: any = {
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    orange: "bg-orange-100 text-orange-700",
  }

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-sm text-gray-500">
            {title}
          </p>

          <h3 className="text-1xl font-bold text-gray-900 mt-3">
            {value}
          </h3>

        </div>

        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>
          <Icon size={22} />
        </div>
      </div>

    </div>
  )
}

/* ================= META ITEM ================= */

function MetaItem({
  label,
  value,
}: any) {

  return (
    <div>

      <p className="text-xs uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-700 truncate">
        {value}
      </p>

    </div>
  )
}

/* ================= FILE ICON ================= */

function getFileIcon(type?: string) {

  if (!type) return File

  if (
    type.includes("pdf")
  ) {
    return FileBadge
  }

  if (
    type.includes("image")
  ) {
    return ImageIcon
  }

  if (
    type.includes("sheet") ||
    type.includes("excel") ||
    type.includes("csv")
  ) {
    return FileSpreadsheet
  }

  if (
    type.includes("zip") ||
    type.includes("rar")
  ) {
    return FileArchive
  }

  if (
    type.includes("word") ||
    type.includes("document")
  ) {
    return FileText
  }

  return File
}

/* ================= FORMAT SIZE ================= */

function formatSize(bytes: number) {

  if (!bytes) return "0 KB"

  const kb = bytes / 1024

  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`
  }

  return `${(kb / 1024).toFixed(2)} MB`
}