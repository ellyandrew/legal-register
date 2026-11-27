"use client"

import { Fragment, useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Paperclip,
  UploadCloud,
  Eye,
  Download,
  Trash2,
  Pencil,
  Save,
  X,
} from "lucide-react"

import FileUpload, { type UploadItem } from "@/components/forms/FileUpload"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { TableRowsSkeleton } from "@/components/ui/TableSkeleton"
import { useToast } from "@/components/ui/Toast"
import { formatText } from "@/lib/helper/formatText"
import {
  DOCUMENT_CATEGORIES,
  getDocumentTypesForCategory,
  MAX_DOCUMENT_MB,
} from "@/lib/constants/documents"

type SavedDocument = {
  attachment_id: string
  title: string | null
  fileName: string
  category: string | null
  document_type: string | null
  description: string | null
  file_type: string | null
  file_size: number | null
  uploadedAt: string
  status: string
}

type Props = {
  casePublicId: string
  readOnly?: boolean
  // called after an upload or delete, so the wizard can refresh its step counts
  onChanged?: () => void
  // number of chosen files that are not uploaded yet
  onPendingChange?: (count: number) => void
}

type UploadFieldError = {
  index: number
  field: keyof NonNullable<UploadItem["error"]>
  message: string
}

type UploadResponse = {
  success?: boolean
  message?: string
  errors?: UploadFieldError[]
}

const formatBytes = (bytes: number | null) => {
  if (!bytes) return "-"

  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 3)

  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(1))} ${sizes[i]}`
}

export default function CreateCaseDocuments({
  casePublicId,
  readOnly = false,
  onChanged,
  onPendingChange,
}: Props) {

  const router = useRouter()
  const toast = useToast()

  const [documents, setDocuments] = useState<SavedDocument[]>([])
  const [loading, setLoading] = useState(true)

  const [files, setFiles] = useState<UploadItem[]>([])
  const [uploadError, setUploadError] = useState("")
  const [uploading, setUploading] = useState(false)

  const [toDelete, setToDelete] = useState<SavedDocument | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    title: "",
    category: "GENERAL",
    document_type: getDocumentTypesForCategory("GENERAL")[0] || "",
    description: "",
  })
  const [savingEdit, setSavingEdit] = useState(false)

  const baseUrl = `/api/cases/file-case/document/${casePublicId}/documents`
  const editDocumentTypes = getDocumentTypesForCategory(editForm.category)

  const fetchDocuments = useCallback(async (initial = false) => {
    try {
      if (initial) setLoading(true)

      const res = await fetch(baseUrl)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data: {
        success?: boolean
        message?: string
        data?: SavedDocument[]
      } = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to load documents", "error")
        return
      }

      setDocuments(data.data ?? [])

    } catch (error) {
      console.error(error)
    } finally {
      if (initial) setLoading(false)
    }
  }, [baseUrl, router, toast])

  useEffect(() => {
    const request = window.setTimeout(() => {
      void fetchDocuments(true)
    }, 0)

    return () => window.clearTimeout(request)
  }, [fetchDocuments])

  // tell the parent how many chosen files are still not uploaded
  useEffect(() => {
    onPendingChange?.(files.length)
  }, [files.length, onPendingChange])

  const changeFiles = (next: UploadItem[]) => {
    setUploadError("")
    setFiles(next)
  }

  const startEditing = (document: SavedDocument) => {
    const category = DOCUMENT_CATEGORIES.some((item) => item === document.category)
      ? document.category || "GENERAL"
      : "GENERAL"
    const documentTypes = getDocumentTypesForCategory(category)
    const documentType = documentTypes.includes(document.document_type || "")
      ? document.document_type || ""
      : documentTypes[0] || ""

    setEditingId(document.attachment_id)
    setEditForm({
      title: document.title || document.fileName,
      category,
      document_type: documentType,
      description: document.description || "",
    })
  }

  const saveDocumentDetails = async (document: SavedDocument) => {
    try {
      setSavingEdit(true)
      const res = await fetch(`${baseUrl}/${document.attachment_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })
      const data: UploadResponse = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to update document details", "error")
        return
      }

      toast(data.message || "Document details updated", "success")
      setEditingId(null)
      await fetchDocuments()
      onChanged?.()
    } catch (error) {
      console.error(error)
      toast("Failed to update document details", "error")
    } finally {
      setSavingEdit(false)
    }
  }

  const upload = async () => {

    if (files.length === 0) return

    // check titles, categories and sizes before sending anything
    let invalid = false

    const checked = files.map((item) => {
      const error: NonNullable<UploadItem["error"]> = {}

      if (!item.title.trim()) error.title = "Title is required"
      if (!item.category) error.category = "Select a category"
      if (!item.documentType) error.documentType = "Select a document type"

      if (item.file.size > MAX_DOCUMENT_MB * 1024 * 1024) {
        error.file = `${item.file.name} exceeds ${MAX_DOCUMENT_MB}MB`
      }

      if (Object.keys(error).length > 0) invalid = true

      return { ...item, error }
    })

    if (invalid) {
      setFiles(checked)

      const fileError = checked.find((item) => item.error?.file)?.error?.file

      if (fileError) setUploadError(fileError)

      return
    }

    try {

      setUploading(true)

      const formData = new FormData()

      files.forEach((item) => {
        formData.append("files", item.file)

        formData.append(
          "meta",
          JSON.stringify({
            title: item.title.trim(),
            category: item.category,
            documentType: item.documentType || "OTHER",
            description: item.description?.trim() || "",
          })
        )
      })

      const res = await fetch(baseUrl, {
        method: "POST",
        body: formData,
      })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data: UploadResponse = await res.json()

      if (!res.ok || !data.success) {

        // show each problem on the file it belongs to
        const errors = data.errors ?? []
        if (errors.length > 0) {

          setFiles(
            files.map((item, i) => {
              const mine = errors.filter((error) => error.index === i)

              if (mine.length === 0) return item

              const error: NonNullable<UploadItem["error"]> = {}

              mine.forEach((issue) => {
                error[issue.field] = issue.message
              })

              return { ...item, error }
            })
          )

          const fileProblems = errors
            .filter((issue) => issue.field === "file")
            .map((issue) => `${files[issue.index]?.file.name}: ${issue.message}`)

          if (fileProblems.length > 0) setUploadError(fileProblems.join(". "))
        }

        toast(data.message || "Failed to upload documents", "error")
        return
      }

      toast(data.message || "Documents uploaded", "success")

      setFiles([])
      setUploadError("")

      await fetchDocuments()
      onChanged?.()

    } catch (error) {

      console.error(error)
      toast("Failed to upload documents", "error")

    } finally {

      setUploading(false)
    }
  }

  const deleteDocument = async () => {

    if (!toDelete) return

    try {

      setDeleting(true)

      const res = await fetch(`${baseUrl}/${toDelete.attachment_id}`, {
        method: "DELETE",
      })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to delete document", "error")
        return
      }

      toast(data.message, "success")

      await fetchDocuments()
      onChanged?.()

    } catch (error) {

      console.error(error)
      toast("Failed to delete document", "error")

    } finally {

      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

      {/* HEADER */}
      <div className="border-b border-gray-200 px-6 py-4 bg-[#f8f8f3] flex items-center gap-2">
        <Paperclip size={18} className="text-[#546512]" />
        <div>
          <h2 className="font-semibold text-gray-800">
            Supporting Documents
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Pleadings, affidavits, evidence and other case files.
          </p>
        </div>
      </div>

      {/* SAVED DOCUMENTS */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#f8f8f3] border-b border-gray-200">
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="px-6 py-4 font-semibold">Document</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Size</th>
              <th className="px-6 py-4 font-semibold">Uploaded</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <TableRowsSkeleton
                rows={3}
                columns={[
                  { type: "text", width: "w-48" },
                  { type: "badge" },
                  { type: "text", width: "w-16" },
                  { type: "text", width: "w-24" },
                  { type: "actions" },
                ]}
              />

            ) : documents.length === 0 ? (

              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-400">
                  No documents uploaded yet
                </td>
              </tr>

            ) : (

              documents.map((doc) => (
                <Fragment key={doc.attachment_id}>
                <tr className="border-b border-gray-100 hover:bg-[#fafaf7] transition">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-800">
                      {doc.title || doc.fileName}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {doc.fileName}
                    </p>
                    {doc.description && (
                      <p className="mt-1 max-w-xl text-xs text-gray-600">
                        {doc.description}
                      </p>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      {formatText(doc.category || "GENERAL")}
                    </span>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatText(doc.document_type || "OTHER")}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatBytes(doc.file_size)}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(doc.uploadedAt).toLocaleDateString()}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-end items-center gap-2">

                      <a
                        href={`${baseUrl}/${doc.attachment_id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open"
                        className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition"
                      >
                        <Eye size={16} />
                      </a>

                      <a
                        href={`${baseUrl}/${doc.attachment_id}/download?download=1`}
                        title="Download"
                        className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition"
                      >
                        <Download size={16} />
                      </a>

                      {!readOnly && (
                        <button
                          type="button"
                          title="Edit document details"
                          onClick={() => startEditing(doc)}
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition cursor-pointer"
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                      {!readOnly && (
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => setToDelete(doc)}
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}

                    </div>
                  </td>
                </tr>

                {editingId === doc.attachment_id && (
                  <tr className="border-b border-gray-100 bg-[#fafaf7]">
                    <td colSpan={5} className="px-6 py-5">
                      <form
                        className="grid gap-4 md:grid-cols-2"
                        onSubmit={(event) => {
                          event.preventDefault()
                          void saveDocumentDetails(doc)
                        }}
                      >
                        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
                          Document title
                          <input
                            value={editForm.title}
                            onChange={(event) =>
                              setEditForm({ ...editForm, title: event.target.value })
                            }
                            maxLength={255}
                            required
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900"
                          />
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
                          Category
                          <select
                            value={editForm.category}
                            onChange={(event) => {
                              const category = event.target.value
                              const documentTypes = getDocumentTypesForCategory(category)
                              setEditForm((current) => ({
                                ...current,
                                category,
                                document_type: documentTypes[0] || "",
                              }))
                            }}
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900"
                          >
                            {DOCUMENT_CATEGORIES.map((category) => (
                              <option key={category} value={category}>
                                {formatText(category)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600">
                          Document type
                          <select
                            value={editForm.document_type}
                            onChange={(event) =>
                              setEditForm({ ...editForm, document_type: event.target.value })
                            }
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900"
                          >
                            {editDocumentTypes.map((type) => (
                              <option key={type} value={type}>
                                {formatText(type)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600 md:col-span-2">
                          Description
                          <textarea
                            value={editForm.description}
                            onChange={(event) =>
                              setEditForm({ ...editForm, description: event.target.value })
                            }
                            rows={3}
                            maxLength={191}
                            placeholder="Add a short description (optional)"
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-normal text-gray-900"
                          />
                        </label>
                        <div className="flex justify-end gap-2 md:col-span-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => setEditingId(null)}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 disabled:opacity-50"
                          >
                            <X size={15} />Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingEdit}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#546512] px-3 py-2 text-sm text-white disabled:opacity-50"
                          >
                            <Save size={15} />{savingEdit ? "Saving…" : "Save changes"}
                          </button>
                        </div>
                      </form>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))
            )}

          </tbody>
        </table>
      </div>

      {/* UPLOAD */}
      {!readOnly && (
        <div className="p-6 border-t border-gray-200 space-y-4">

          <FileUpload
            files={files}
            setFiles={changeFiles}
            error={uploadError}
            maxSizeMB={MAX_DOCUMENT_MB}
          />

          {files.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={upload}
                disabled={uploading}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl transition text-white
                  ${uploading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#546512] hover:bg-[#46530f] cursor-pointer"}`}
              >
                <UploadCloud size={18} />
                {uploading
                  ? "Uploading..."
                  : `Upload ${files.length} file${files.length === 1 ? "" : "s"}`}
              </button>
            </div>
          )}

        </div>
      )}

      {/* DELETE */}
      <ConfirmModal
        open={!!toDelete}
        onClose={() => {
          if (!deleting) setToDelete(null)
        }}
        onConfirm={deleteDocument}
        loading={deleting}
        variant="danger"
        title="Delete Document"
        description={`Are you sure you want to delete ${toDelete?.title || toDelete?.fileName || "this document"}? This action cannot be undone.`}
        confirmText="Delete Document"
      />

    </div>
  )
}
