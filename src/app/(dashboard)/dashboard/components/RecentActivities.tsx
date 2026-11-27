import { Activity } from "lucide-react"

export type RecentActivityItem = {
  id: string | number
  action: string
  entity: string
  description: string | null
  createdAt: string
  userName: string
}

type RecentActivitiesProps = {
  items: RecentActivityItem[]
  title?: string
  description?: string
}

export default function RecentActivities({
  items,
  title = "Recent Activity",
  description = "Latest operational updates and system events",
}: RecentActivitiesProps) {
  return (
    <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#1f2937]">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        <Activity size={22} className="text-[#546512]" />
      </div>

      {items.length > 0 ? (
        <ul className="space-y-4">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-[#edf0f2] p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-[#1f2937]">
                    {item.description || `${item.action} ${item.entity}`}
                  </p>
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {item.userName} · {item.action} · {item.entity}
                  </p>
                </div>
                <time
                  className="shrink-0 text-right text-xs text-gray-500"
                  dateTime={item.createdAt}
                >
                  {new Intl.DateTimeFormat("en-KE", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Africa/Nairobi",
                  }).format(new Date(item.createdAt))}
                </time>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-8 text-center text-sm text-gray-500">
          No recent activities found.
        </div>
      )}
    </section>
  )
}
