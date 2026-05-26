"use client"

import CollapsibleCard from "@/components/ui/CollapsibleCard"
import CaseStageBadge from "@/components/ui/CaseStageBadge"
import CaseStatusBadge from "@/components/ui/CaseStatusBadge"
import {
  BriefcaseBusiness,
  Calendar
} from "lucide-react"

export default function AssignedCasesPanel({ user }: any) {
  const cases = user.assignedCases || []

  return (
    <CollapsibleCard
      title="Assigned Cases"
      icon={<BriefcaseBusiness size={18} />}
      rightContent={
        <span className="text-xs text-gray-400">
          {cases.length} active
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
              <div className="flex justify-between">

                <h4 className="font-semibold text-gray-800">
                  {item.case_number}
                </h4>

                <CaseStageBadge stage={item.case_stage} />
              </div>

              <div className="mt-3 flex justify-between items-center">

                <CaseStatusBadge status={item.status} />

                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Calendar size={13} />
                  {formatDate(item.updatedAt)}
                </span>

              </div>
            </div>
          ))
        ) : (
          <Empty text="No assigned cases found" />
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

function Empty({ text }: any) {
  return (
    <div className="text-center py-10 text-gray-400 text-sm">
      {text}
    </div>
    )
}