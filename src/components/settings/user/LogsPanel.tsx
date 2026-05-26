"use client"

import CollapsibleCard from "@/components/ui/CollapsibleCard"
import {
  Clock,
  Activity
} from "lucide-react"

export default function LogsPanel({ user }: any) {
  const logs = user.event_logs || []

  return (
    <CollapsibleCard
      title="Audit Activity"
      icon={<Activity size={18} />}
      rightContent={
        <span className="text-xs text-gray-400">
          Last {logs.length} actions
        </span>
      }
    >
      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">

        {logs.length ? (
          logs.map((log: any, i: number) => (
            <div
              key={i}
              className="border-l-4 border-[#546512] bg-gray-50 rounded-xl p-4"
            >
              <div className="flex justify-between">

                <h4 className="font-medium text-gray-800">
                  {formatAction(log.action)}
                </h4>

                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock size={12} />
                  {formatDate(log.createdAt)}
                </span>
              </div>

              {log.description && (
                <p className="text-sm text-gray-600 mt-2">
                  {log.description}
                </p>
              )}

              {log.entity && (
                <p className="text-xs text-gray-400 mt-2">
                  {log.entity} #{log.entity_id}
                </p>
              )}
            </div>
          ))
        ) : (
          <Empty text="No activity logs found" />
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

function Empty({ text }: any) {
  return (
    <div className="text-center py-10 text-gray-400 text-sm">
      {text}
    </div>
  )
}