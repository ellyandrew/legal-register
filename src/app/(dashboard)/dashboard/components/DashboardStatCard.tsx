import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

type DashboardStatCardProps = {
  label: string
  value: ReactNode
  icon: LucideIcon
  description?: string
}

export default function DashboardStatCard({ label, value, icon: Icon, description }: DashboardStatCardProps) {
  return (
    <div className="flex min-h-32 items-start justify-between gap-4 rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="mt-2 break-words text-2xl font-bold leading-tight text-[#1f2937]">{value}</p>
        {description && <p className="mt-3 text-xs leading-relaxed text-gray-500">{description}</p>}
      </div>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#546512]/10 text-[#546512]">
        <Icon size={22} />
      </div>
    </div>
  )
}
