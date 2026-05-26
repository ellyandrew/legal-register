"use client"

import {
  Scale,
  ShieldAlert,
} from "lucide-react"

export default function CaseTypeBadge({
  type,
}: {
  type: string
}) {

  const config = {
    LITIGATION_CASE: {
      label: "Litigation Case",
      icon: <Scale size={14} />,
      className:
        "bg-blue-100 text-blue-700",
    },

    WILDLIFE_DAMAGE_CLAIM: {
      label: "Wildlife Damage Claim",
      icon: <ShieldAlert size={14} />,
      className:
        "bg-amber-100 text-amber-700",
    },
  } as const

  const item =
    config[type as keyof typeof config]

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