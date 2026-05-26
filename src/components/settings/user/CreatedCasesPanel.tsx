"use client"

import CollapsibleCard from "@/components/ui/CollapsibleCard"
import CaseStageBadge from "@/components/ui/CaseStageBadge"
import {
  FolderPlus,
  Calendar,
  Scale
} from "lucide-react"

export default function CreatedCasesPanel({ user }: any) {
  const cases = user.createdCases || []

  return (
    <CollapsibleCard
      title="Cases Created"
      icon={<FolderPlus size={18} />}
      rightContent={
        <span className="text-xs text-gray-400">
          {cases.length} records
        </span>
      }
    >
      <div className="space-y-4">
        {cases.length ? (
          cases.map((item: any) => (
            <div
              key={item.case_id}
              className="border rounded-2xl p-5 hover:border-[#546512] transition"
            >
              <div className="flex justify-between items-start">

                <div>
                  <h4 className="font-semibold text-gray-800">
                    {item.case_number}
                  </h4>

                  <p className="text-xs text-gray-500">
                    Ref: {item.reference_number}
                  </p>
                </div>

                <CaseStageBadge stage={item.case_stage} />
              </div>

              <div className="flex items-center gap-5 mt-4 text-sm text-gray-600">
                <Meta
                  icon={<Scale size={14} />}
                  label={formatText(item.case_type)}
                />

                <Meta
                  icon={<Calendar size={14} />}
                  label={formatDate(item.createdAt)}
                />
              </div>
            </div>
          ))
        ) : (
          <Empty text="No created cases found" />
        )}
      </div>
    </CollapsibleCard>
  )
}



function formatDate(date: string) {
  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatText(text: string) {
  return text
    ?.replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase())
}

function formatAction(action: string) {
  return formatText(action)
}

function Meta({ icon, label }: any) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      {label}
    </div>
  )
}

function Empty({ text }: any) {
  return (
    <div className="text-center py-10 text-gray-400 text-sm">
      {text}
    </div>
    )
}