"use client"

import {
  FileText,
  FolderOpen,
  Clock3,
  Gavel,
  ShieldCheck, User2
} from "lucide-react"

type Props = {
  active: string
  onChange: (tab: string) => void
}

const tabs = [
  {
    key: "overview",
    label: "Overview",
    icon: FileText,
  },
  {
    key: "documents",
    label: "Documents",
    icon: FolderOpen,
  },
  {
    key: "timeline",
    label: "Timeline",
    icon: Clock3,
  },
  {
    key: "hearings",
    label: "Hearings",
    icon: Gavel,
  },
  {
    key: "parties",
    label: "Parties",
    icon: User2,
  },
  {
    key: "advocates",
    label: "Advocates",
    icon: User2,
  },
  {
    key: "financials",
    label: "Financials",
    icon: FileText,
  }
]

export default function CaseTabs({
  active,
  onChange,
}: Props) {

  return (
    <div className="sticky top-[70px] z-20 bg-[#f5f7f2] py-3 backdrop-blur-sm">
    <div className="bg-white border border-gray-200 rounded-2xl p-2 flex flex-wrap gap-2">

      {tabs.map((tab) => {

        const Icon = tab.icon

        const isActive = active === tab.key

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

          </button>
        )
      })}

    </div>
    </div>
  )
}