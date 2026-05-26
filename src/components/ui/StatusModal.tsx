"use client"

import { useState } from "react"
import { X, Check } from "lucide-react"

const formatText = (text: string) =>
  text?.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase())

export default function StatusModal({
  open,
  onClose,
  title,
  allowedStatuses,
  onConfirm,
  loading,
}: any) {

  const [selected, setSelected] = useState<string | null>(null)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">

      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={!loading ? onClose : undefined}
      />

      {/* MODAL */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-5">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">
            {title}
          </h2>
          <button
            onClick={!loading ? onClose : undefined}
            className="cursor-pointer disabled:opacity-50"
            disabled={loading}
          >
            <X size={18} />
          </button>
        </div>

        {/* OPTIONS */}
        <div className="space-y-2">
          {allowedStatuses.map((status: string) => {
            const isSelected = selected === status

            return (
              <button
                key={status}
                onClick={() => setSelected(status)}
                disabled={loading}
                className={`w-full text-left px-4 py-3 border rounded-lg flex justify-between items-center transition cursor-pointer
                  ${isSelected
                    ? "bg-[#546512] text-white border-[#546512]"
                    : "hover:bg-gray-50"
                  }
                `}
              >
                <span className="font-medium text-sm">
                  {formatText(status)}
                </span>

                {isSelected && <Check size={16} />}
              </button>
            )
          })}

          {allowedStatuses.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              No status updates available
            </p>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex justify-between items-center pt-2">

          <button
            onClick={onClose}
            disabled={loading}
            className="text-sm px-4 py-2 border rounded-md hover:bg-red-100 hover:text-red-500 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={() => selected && onConfirm(selected)}
            disabled={!selected || loading}
            className="bg-[#546512] text-white px-5 py-2 rounded-md text-sm disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Updating..." : "Confirm"}
          </button>

        </div>

      </div>
    </div>
  )
}