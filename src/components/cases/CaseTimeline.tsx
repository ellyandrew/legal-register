"use client"

import { useMemo, useState } from "react"

import {
  Activity,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileEdit,
  FilePlus2,
  UserPlus,
  Landmark,
  MessageSquare,
  UploadCloud,
  User2,
  Trash2,
  Search,
} from "lucide-react"

import { formatTimelineTime } from "@/lib/helper/formatTimelineTime"

type TimelineItem = {
  log_id: number
  action: string
  description?: string | null
  createdAt: string
  user?: {
    full_name?: string | null
  } | null
}

type Props = {
  logs: TimelineItem[]
}

const DEFAULT_UI = {
  icon: Activity,
  color: "text-gray-700",
  bg: "bg-gray-50",
  border: "border-gray-200",
}

const TIMELINE_KEYWORDS = [
  {
    keywords: ["CREATE", "CREATED"],
    ui: {
      icon: FilePlus2,
      color: "text-blue-700",
      bg: "bg-blue-50",
      border: "border-blue-200",
    },
  },

  {
    keywords: ["UPDATE", "UPDATED", "EDIT"],
    ui: {
      icon: FileEdit,
      color: "text-orange-700",
      bg: "bg-orange-50",
      border: "border-orange-200",
    },
  },

  {
    keywords: ["DELETE", "DELETED", "REMOVE"],
    ui: {
      icon: Trash2,
      color: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
    },
  },

  {
    keywords: ["UPLOAD", "UPLOADED", "DOCUMENT"],
    ui: {
      icon: UploadCloud,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
    },
  },

  {
    keywords: ["ASSIGN", "ASSIGNED"],
    ui: {
      icon: UserPlus,
      color: "text-indigo-700",
      bg: "bg-indigo-50",
      border: "border-indigo-200",
    },
  },

  {
    keywords: ["CLOSE", "CLOSED", "RESOLVED"],
    ui: {
      icon: CheckCircle2,
      color: "text-green-700",
      bg: "bg-green-50",
      border: "border-green-200",
    },
  },

  {
    keywords: ["COMMENT", "MESSAGE"],
    ui: {
      icon: MessageSquare,
      color: "text-yellow-700",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
    },
  },

  {
    keywords: ["HEARING", "SCHEDULED"],
    ui: {
      icon: CalendarClock,
      color: "text-cyan-700",
      bg: "bg-cyan-50",
      border: "border-cyan-200",
    },
  },

  {
    keywords: ["STAGE", "COURT"],
    ui: {
      icon: Landmark,
      color: "text-purple-700",
      bg: "bg-purple-50",
      border: "border-purple-200",
    },
  },
]

function getTimelineUI(action: string) {
  const upper = action.toUpperCase()

  const match = TIMELINE_KEYWORDS.find((item) =>
    item.keywords.some((keyword) =>
      upper.includes(keyword)
    )
  )

  return match?.ui || DEFAULT_UI
}

export default function CaseTimeline({
  logs,
}: Props) {
  const [search, setSearch] = useState("")

  const filteredLogs = useMemo(() => {
    return logs.filter((log) =>
      `${log.action} ${log.description || ""} ${
        log.user?.full_name || ""
      }`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [logs, search])

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
              <Clock3
                size={26}
                className="text-[#546512]"
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Case Timeline
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Complete legal activity history
              </p>
            </div>
          </div>

          {/* SEARCH */}
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search activity..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="w-full h-11 rounded-2xl border border-gray-300 bg-white pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
            />
          </div>
        </div>
      </div>

      {/* TIMELINE */}
      <div className="bg-white border border-gray-200 rounded p-6 shadow-sm overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="py-20 text-center">
            <Clock3
              size={46}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-5 text-lg font-semibold text-gray-700">
              No Activity Found
            </h3>
          </div>
        ) : (
          <div className="max-h-[75vh] overflow-y-auto px-6 py-8 relative">
            <div className="absolute left-[39px] top-0 bottom-0 w-px bg-gray-200" />

            <div className="space-y-8">
              {filteredLogs.map((item) => {
                const config = getTimelineUI(
                  item.action
                )

                const Icon = config.icon

                return (
                  <div
                    key={item.log_id}
                    className="relative flex gap-5"
                  >
                    {/* ICON */}
                    <div
                      className={`relative z-10 w-9 h-9 rounded-full border flex items-center justify-center ${config.bg} ${config.border}`}
                    >
                      <Icon
                        size={16}
                        className={config.color}
                      />
                    </div>

                    {/* CONTENT */}
                    <div className="flex-1">
                      <div className="bg-gray-50 border border-gray-300 rounded-2xl p-5">
                        <div className="flex flex-col lg:flex-row lg:justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-gray-800">
                              {formatAction(
                                item.action
                              )}
                            </h3>

                            <p className="text-sm text-gray-600 mt-2">
                              {item.description ||
                                "No additional details"}
                            </p>
                          </div>

                          <p className="text-sm text-gray-500 whitespace-nowrap">
                            {formatTimelineTime(
                              item.createdAt
                            )}
                          </p>
                        </div>

                        {/* USER */}
                        <div className="mt-5 pt-5 border-t flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#546512]/10 flex items-center justify-center">
                            <User2
                              size={18}
                              className="text-[#546512]"
                            />
                          </div>

                          <div>
                            <p className="text-xs text-gray-500">
                              Action By
                            </p>

                            <p className="text-sm font-medium">
                              {item.user
                                ?.full_name ||
                                "System"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function formatAction(action: string) {
  return action
    ?.replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) =>
      l.toUpperCase()
    )
}