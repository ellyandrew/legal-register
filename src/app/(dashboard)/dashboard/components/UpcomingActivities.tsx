import { BellRing, CalendarClock } from "lucide-react"

export type UpcomingActivityItem = {
  id: string | number
  title: string
  type: string
  caseNumber: string
  station: string
  location: string | null
  scheduledAt: string
}

type UpcomingActivitiesProps = {
  items: UpcomingActivityItem[]
}

export default function UpcomingActivities({ items }: UpcomingActivitiesProps) {
  return (
    <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#1f2937]">
            Upcoming Activities
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            The next scheduled activities across cases
          </p>
        </div>
        <BellRing size={22} className="text-[#546512]" />
      </div>

      {items.length > 0 ? (
        <ol className="relative mt-6 space-y-4 before:absolute before:bottom-6 before:left-[9px] before:top-3 before:w-px before:bg-gray-200">
          {items.map((item) => (
            <li
              key={item.id}
              className="relative grid grid-cols-[20px_minmax(0,1fr)] gap-3"
            >
              <span
                className="relative z-10 mt-5 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-[#71852b] ring-1 ring-gray-200"
                aria-hidden="true"
              />
              <article className="min-w-0 rounded-2xl border border-[#edf0f2] bg-white p-4 transition hover:border-gray-300 hover:shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#546512]">
                      {new Intl.DateTimeFormat("en-KE", {
                        dateStyle: "full",
                        timeZone: "Africa/Nairobi",
                      }).format(new Date(item.scheduledAt))}
                    </p>
                    <h3 className="mt-1 break-words font-semibold text-[#1f2937]">
                      {item.title}
                    </h3>
                  </div>
                  <time
                    className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-[#546512]"
                    dateTime={item.scheduledAt}
                  >
                    <CalendarClock size={16} />
                    {new Intl.DateTimeFormat("en-KE", {
                      timeStyle: "short",
                      timeZone: "Africa/Nairobi",
                    }).format(new Date(item.scheduledAt))}
                  </time>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <span className="font-semibold text-[#546512]">{item.caseNumber}</span>
                  <span>{item.type}</span>
                  <span>{item.station}{item.location ? ` · ${item.location}` : ""}</span>
                </div>
              </article>
            </li>
          ))}
        </ol>
      ) : (
        <div className="py-10 text-center">
          <CalendarClock size={42} className="mx-auto text-gray-300" />
          <p className="mt-3 text-sm text-gray-500">
            No upcoming activities scheduled
          </p>
        </div>
      )}
    </section>
  )
}
