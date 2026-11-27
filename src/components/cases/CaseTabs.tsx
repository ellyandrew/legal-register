"use client"

import {
  FileText,
  FolderOpen,
  Clock3,
  Gavel,
  Users,
  Wallet,
  CalendarClock,
} from "lucide-react"

type Props = {
  active: string
  onChange: (tab: string) => void
  // small number next to a tab, e.g. { parties: 3, documents: 5 }
  counts?: Record<string, number>
}

export const CASE_TABS = [
  { key: "overview", label: "Overview", icon: FileText },
  { key: "parties", label: "Parties & Advocates", icon: Users },
  { key: "documents", label: "Documents", icon: FolderOpen },
  { key: "activities", label: "Activities", icon: CalendarClock },
  // { key: "hearings", label: "Hearings", icon: Gavel },
  { key: "financials", label: "Financials", icon: Wallet },
  { key: "timeline", label: "Timeline", icon: Clock3 },
]

export const CASE_TAB_KEYS = CASE_TABS.map((tab) => tab.key)

export default function CaseTabs({
  active,
  onChange,
  counts = {},
}: Props) {

  return (
    <div className="sticky top-[70px] z-20 bg-[#f5f7f2] py-3 backdrop-blur-sm">
      <div className="bg-white border border-gray-200 rounded-2xl p-2 flex flex-wrap gap-2">

        {CASE_TABS.map((tab) => {

          const Icon = tab.icon
          const isActive = active === tab.key
          const count = counts[tab.key]

          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={`
                h-11 px-4 rounded-xl text-sm font-medium transition flex items-center gap-2 cursor-pointer
                ${isActive
                  ? "bg-[#546512] text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"}
              `}
            >
              <Icon size={17} />

              {tab.label}

              {typeof count === "number" && count > 0 && (
                <span
                  className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center
                    ${isActive
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"}`}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}

      </div>
    </div>
  )
}