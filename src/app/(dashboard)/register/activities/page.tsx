"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarClock, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"

import { useToast } from "@/components/ui/Toast"
import Select from "@/components/forms/Select"
import { formatText } from "@/lib/helper/formatText"
import {
  ACTIVITY_STATUSES,
  ACTIVITY_TYPES,
} from "@/lib/constants/caseTracking"

type Activity = {
  activity_id: string
  activity_title: string
  activity_type: string
  activity_status: string
  scheduled_at: string | null
  description: string | null
  location: string | null
  case_register: {
    public_id: string
    case_number: string
    reference_number: string
    assignedTo: { full_name: string } | null
    region: { region_name: string }
    station: { station_name: string }
  }
}

type Pagination = {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

const STATUS_STYLES: Record<string, string> = {
  UPCOMING: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-green-100 text-green-700",
  POSTPONED: "bg-orange-100 text-orange-700",
  CANCELLED: "bg-gray-100 text-gray-600",
}

const formatScheduledAt = (value: string | null) => {
  if (!value) return "Not scheduled"

  return new Intl.DateTimeFormat("en-KE", {
    timeZone: "Africa/Nairobi",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

const formatActivityDate = (value: string | null) => {
  if (!value) return "Date not set"

  return new Intl.DateTimeFormat("en-KE", {
    timeZone: "Africa/Nairobi",
    dateStyle: "full",
  }).format(new Date(value))
}

export default function ActivitiesPage() {
  const router = useRouter()
  const toast = useToast()
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0,
  })
  const [activityType, setActivityType] = useState("")
  const [activityStatus, setActivityStatus] = useState("")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  const fetchActivities = useCallback(async () => {
    setLoading(true)

    try {
      const params = new URLSearchParams({
        type: activityType,
        status: activityStatus,
        fromDate,
        toDate,
        page: String(page),
      })
      const response = await fetch(`/api/cases/activities?${params}`)

      if (response.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const payload = await response.json()

      if (!response.ok || !payload.success) {
        toast(payload.message || "Could not load activities", "error")
        return
      }

      setActivities(payload.data)
      setPagination(payload.pagination)
    } catch (error) {
      console.error(error)
      toast("Could not load activities", "error")
    } finally {
      setLoading(false)
    }
  }, [activityStatus, activityType, fromDate, page, router, toDate, toast])

  useEffect(() => {
    const request = window.setTimeout(() => {
      void fetchActivities()
    }, 0)

    return () => window.clearTimeout(request)
  }, [fetchActivities])

  const resetFilters = () => {
    setActivityType("")
    setActivityStatus("")
    setFromDate("")
    setToDate("")
    setPage(1)
  }

  const changeFilter = (change: () => void) => {
    change()
    setPage(1)
  }

  const firstRow = pagination.total === 0
    ? 0
    : (pagination.page - 1) * pagination.pageSize + 1
  const lastRow = Math.min(
    pagination.page * pagination.pageSize,
    pagination.total,
  )

  return (
    <main className="min-w-0 space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-[#546512]/10 p-3 text-[#546512]">
            <CalendarClock size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Case Activities</h1>
            <p className="mt-1 text-sm text-gray-500">
              Review scheduled and completed activities across cases you can access.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-gray-300 px-4 text-sm text-gray-700 hover:bg-white"
        >
          <RotateCcw size={16} />Reset filters
        </button>
      </header>

      <section className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <Select
          name="activityType"
          label="Activity type"
          value={activityType}
          placeholder="All types"
          onChange={(event) =>
            changeFilter(() => setActivityType(event.target.value))
          }
          options={ACTIVITY_TYPES.map((type) => ({
            value: type,
            label: formatText(type),
          }))}
        />
        <Select
          name="activityStatus"
          label="Status"
          value={activityStatus}
          placeholder="All statuses"
          onChange={(event) =>
            changeFilter(() => setActivityStatus(event.target.value))
          }
          options={ACTIVITY_STATUSES.map((status) => ({
            value: status,
            label: formatText(status),
          }))}
        />
        <label className="flex flex-col gap-1.5 text-sm text-gray-700">
          From date
          <input
            type="date"
            value={fromDate}
            onChange={(event) =>
              changeFilter(() => setFromDate(event.target.value))
            }
            className="h-10 rounded-lg border border-gray-300 px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-gray-700">
          To date
          <input
            type="date"
            value={toDate}
            onChange={(event) =>
              changeFilter(() => setToDate(event.target.value))
            }
            className="h-10 rounded-lg border border-gray-300 px-3 text-sm"
          />
        </label>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">Activity timeline</h2>
            <p className="mt-1 text-xs text-gray-500">
              {pagination.total} matching record{pagination.total === 1 ? "" : "s"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchActivities()}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="px-5 py-16 text-center text-sm text-gray-500">
            No activities match these filters.
          </div>
        ) : (
          <ol className="relative space-y-4 p-5 before:absolute before:bottom-8 before:left-[15px] before:top-8 before:w-px before:bg-gray-200 sm:p-6">
            {activities.map((activity) => (
              <li
                key={activity.activity_id}
                className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-3"
              >
                <span
                  className={`relative z-10 mt-5 h-3.5 w-3.5 rounded-full border-[3px] border-white ring-1 ring-gray-200 ${activity.activity_status === "COMPLETED" ? "bg-emerald-600" : activity.activity_status === "IN_PROGRESS" ? "bg-amber-500" : activity.activity_status === "CANCELLED" ? "bg-gray-400" : "bg-[#71852b]"}`}
                  aria-hidden="true"
                />
                <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 hover:shadow-md sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#546512]">
                        {formatActivityDate(activity.scheduled_at)}
                      </p>
                      <h3 className="mt-1 break-words text-base font-semibold text-gray-900">
                        {activity.activity_title}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex w-fit shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[activity.activity_status] ?? "bg-gray-100 text-gray-700"}`}
                    >
                      {formatText(activity.activity_status)}
                    </span>
                  </div>

                  {activity.description && (
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                      {activity.description}
                    </p>
                  )}

                  <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                      <Link
                        href={`/register/cases/details/${activity.case_register.public_id}`}
                        className="font-semibold text-[#546512] hover:underline"
                      >
                        {activity.case_register.case_number}
                      </Link>
                      <span className="text-gray-500">
                        {formatText(activity.activity_type)}
                      </span>
                      <span className="text-gray-500">
                        {activity.case_register.assignedTo?.full_name ?? "Unassigned"}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 sm:text-right">
                      <p>{formatScheduledAt(activity.scheduled_at)}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {activity.case_register.region.region_name} · {activity.case_register.station.station_name}
                      </p>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}

        <footer className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-sm text-gray-600">
          <span>
            Showing {firstRow}–{lastRow} of {pagination.total}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={loading || page <= 1}
              aria-label="Previous page"
              className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={loading || page >= pagination.totalPages}
              aria-label="Next page"
              className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </footer>
      </section>
    </main>
  )
}
