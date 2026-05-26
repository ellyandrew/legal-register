"use client"

import { X, AlertTriangle } from "lucide-react"

type Props = {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  description?: string
  confirmText?: string
  loading?: boolean
  variant?: "danger" | "primary"
}

export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to proceed?",
  loading = false,
  confirmText,
  variant
}: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">

      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* MODAL */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4 animate-in fade-in zoom-in-95">

        {/* HEADER */}
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="text-red-600" size={18} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">{title}</h2>
              <p className="text-sm text-gray-500 mt-1">{description}</p>
            </div>
          </div>

          <button className="cursor-pointer" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-2 pt-2">

          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-md border hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm rounded-md text-white cursor-pointer ${
              variant === "danger"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[#546512] hover:bg-[#43510f]"
            }`}
          >
            {loading ? "Processing..." : confirmText || "Confirm"}
          </button>

        </div>

      </div>
    </div>
  )
}