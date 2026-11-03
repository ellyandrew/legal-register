"use client"

import {
  Activity,
  Landmark,
  Hourglass,
  Handshake,
  BadgeCheck,
  Trophy,
  XCircle,
  Undo2,
  Lock, History
} from "lucide-react"

export default function CaseStatusBadge({
  status,
}: {
  status: string
}) {

  const config = {
    DRAFT: {
      label: "Incomplete",
      icon: <History size={14} />,
      className:
        "bg-orange-100 text-orange-700",
    },

    ACTIVE_PRE_TRIAL: {
      label: "Active Pre Trial",
      icon: <Activity size={14} />,
      className:
        "bg-blue-100 text-blue-700",
    },

    ACTIVE_HEARING: {
      label: "Active Hearing",
      icon: <Landmark size={14} />,
      className:
        "bg-orange-100 text-orange-700",
    },

    ACTIVE_AWAITING_JUDGMENT: {
      label: "Awaiting Judgment",
      icon: <Hourglass size={14} />,
      className:
        "bg-purple-100 text-purple-700",
    },

    AWAITING_SETTLEMENT: {
      label: "Awaiting Settlement",
      icon: <Handshake size={14} />,
      className:
        "bg-yellow-100 text-yellow-700",
    },

    SETTLED: {
      label: "Settled",
      icon: <BadgeCheck size={14} />,
      className:
        "bg-emerald-100 text-emerald-700",
    },

    JUDGMENT_WON: {
      label: "Judgment Won",
      icon: <Trophy size={14} />,
      className:
        "bg-green-100 text-green-700",
    },

    JUDGMENT_LOST: {
      label: "Judgment Lost",
      icon: <XCircle size={14} />,
      className:
        "bg-red-100 text-red-700",
    },

    APPEAL_FILED: {
      label: "Appeal Filed",
      icon: <Undo2 size={14} />,
      className:
        "bg-indigo-100 text-indigo-700",
    },

    CLOSED: {
      label: "Closed",
      icon: <Lock size={14} />,
      className:
        "bg-gray-100 text-gray-700",
    },
  } as const

  const item =
    config[status as keyof typeof config]

  if (!item) return null

  return (
    <span
      className={`px-2.5 py-1 text-xs rounded-full font-medium inline-flex items-center gap-1 whitespace-nowrap ${item.className}`}
    >
      {item.icon}
      {item.label}
    </span>
  )
}