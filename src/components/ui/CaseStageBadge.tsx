"use client"

import {
  Clock3,
  FileEdit,
  FolderOpen,
  MessageSquareMore,
  Gavel,
  ScrollText,
  CheckCircle2, History
} from "lucide-react"

export default function CaseStageBadge({
  stage,
}: {
  stage: string
}) {

  const config = {
    DRAFT: {
      label: "Draft",
      icon: <History size={14} />,
      className:
        "bg-orange-100 text-orange-700",
    },

    PENDING: {
      label: "Pending",
      icon: <Clock3 size={14} />,
      className:
        "bg-gray-100 text-gray-700",
    },

    EDIT: {
      label: "Edit",
      icon: <FileEdit size={14} />,
      className:
        "bg-orange-100 text-orange-700",
    },

    FILED: {
      label: "Filed",
      icon: <FolderOpen size={14} />,
      className:
        "bg-blue-100 text-blue-700",
    },

    MENTION: {
      label: "Mention",
      icon: <MessageSquareMore size={14} />,
      className:
        "bg-yellow-100 text-yellow-700",
    },

    HEARING: {
      label: "Hearing",
      icon: <Gavel size={14} />,
      className:
        "bg-purple-100 text-purple-700",
    },

    JUDGMENT: {
      label: "Judgment",
      icon: <ScrollText size={14} />,
      className:
        "bg-indigo-100 text-indigo-700",
    },

    CLOSED: {
      label: "Closed",
      icon: <CheckCircle2 size={14} />,
      className:
        "bg-emerald-100 text-emerald-700",
    },
  } as const

  const item =
    config[stage as keyof typeof config]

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