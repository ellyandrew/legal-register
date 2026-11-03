"use client"

import { useEffect } from "react"
import type { ElementType, FormEvent, ReactNode } from "react"
import { X } from "lucide-react"

type Props = {
  open: boolean
  onClose: () => void
  onSubmit: () => void
  title: string
  description?: string
  icon?: ElementType
  submitText?: string
  cancelText?: string
  loading?: boolean
  size?: "sm" | "md" | "lg" | "xl"
  children: ReactNode
}

const SIZES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
}

export default function FormModal({
  open,
  onClose,
  onSubmit,
  title,
  description,
  icon: Icon,
  submitText = "Save",
  cancelText = "Cancel",
  loading = false,
  size = "md",
  children,
}: Props) {

  // close on Escape (not while saving)
  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose()
    }

    document.addEventListener("keydown", onKeyDown)

    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, loading, onClose])

  if (!open) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    if (!loading) onSubmit()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >

      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => {
          if (!loading) onClose()
        }}
      />

      {/* MODAL */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className={`relative bg-white rounded-xl shadow-xl w-full ${SIZES[size]} max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95`}
      >

        {/* HEADER */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-gray-200">
          <div className="flex gap-3">
            {Icon && (
              <div className="w-10 h-10 shrink-0 rounded-full bg-[#546512]/10 flex items-center justify-center">
                <Icon className="text-[#546512]" size={18} />
              </div>
            )}

            <div>
              <h2
                id="form-modal-title"
                className="font-semibold text-gray-800"
              >
                {title}
              </h2>

              {description && (
                <p className="text-sm text-gray-500 mt-1">
                  {description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
            className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY (scrolls when the form is long) */}
        <div className="p-6 overflow-y-auto space-y-5">
          {children}
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-2 p-6 pt-4 border-t border-gray-200 bg-[#fafbf7] rounded-b-xl">

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm rounded-md border bg-white hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelText}
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm rounded-md text-white bg-[#546512] hover:bg-[#43510f] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : submitText}
          </button>

        </div>

      </form>
    </div>
  )
}