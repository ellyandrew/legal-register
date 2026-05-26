"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

export default function CollapsibleCard({
  title,
  icon,
  children,
  defaultOpen = false,
  rightContent,
}: any) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">

      {/* HEADER */}
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between p-5 cursor-pointer"
      >
        <div className="flex items-center gap-2 font-semibold text-gray-800">
          {icon}
          {title}
        </div>

        <div className="flex items-center gap-3">
          {rightContent}

          <ChevronDown
            size={18}
            className={`transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {/* CONTENT */}
      {open && (
        <div className="px-5 pb-5 border-t">
          {children}
        </div>
      )}
    </div>
  )
}