"use client"

// components/cases/CaseActivities.tsx
//
// What was done on the case and what is scheduled: hearings, mentions,
// filing deadlines, document submissions, follow-ups.
//   <CaseActivities casePublicId={id} readOnly={!canEdit} onChanged={reload} />

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  CalendarClock,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  MapPin,
  RotateCcw,
  AlertTriangle,
  ChevronDown,
  Type,
} from "lucide-react"

import FormModal from "@/components/forms/FormModal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"
import { TableRowsSkeleton } from "@/components/ui/TableSkeleton"
import { useToast } from "@/components/ui/Toast"
import { formatText } from "@/lib/helper/formatText"
import {
  ACTIVITY_STATUSES,
  ACTIVITY_TYPES,
} from "@/lib/constants/caseTracking"

type Activity = {
  activity_id: string
  activity_title: string
  description: string | null
  activity_type: string
  activity_status: string
  scheduled_at: string | null
  completed_at: string | null
  location: string | null
  outcome: string | null
  remarks: string | null
  created_by_name: string | null
  created_at: string
}

type Props = {
  casePublicId: string
  readOnly?: boolean
  // called after every change, so the page can refresh its tab counts
  onChanged?: () => void
}

const STATUS_STYLES: Record<string, string> = {
  UPCOMING: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-green-100 text-green-700",
  POSTPONED: "bg-orange-100 text-orange-700",
  CANCELLED: "bg-gray-100 text-gray-600",
}

const formatDateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-"

// ISO date <-> the value of <input type="datetime-local"> (browser time)
const toLocalInput = (iso: string | null) => {
  if (!iso) return ""

  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, "0")

  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

const fromLocalInput = (value: string) =>
  value ? new Date(value).toISOString() : null

export default function CaseActivities({
  casePublicId,
  readOnly = false,
  onChanged,
}: Props) {

  const router = useRouter()
  const toast = useToast()

  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: "", type: "" })

  const [modal, setModal] = useState<{
    open: boolean
    editing: Activity | null
    preset?: string
  }>({ open: false, editing: null })

  const [toDelete, setToDelete] = useState<Activity | null>(null)
  const [deleting, setDeleting] = useState(false)

  const baseUrl = `/api/cases/details/${casePublicId}/activities`

  // silent = keep the rows on screen while reloading (after a change)
  const fetchActivities = async (silent = false) => {
    try {
      if (!silent) setLoading(true)

      const params = new URLSearchParams({
        status: filters.status,
        activity_type: filters.type,
      })

      const res = await fetch(`${baseUrl}?${params}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to load activities", "error")
        return
      }

      setActivities(data.data)

    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActivities()
  }, [casePublicId, filters.status, filters.type])

  const refresh = async () => {
    await fetchActivities(true)
    onChanged?.()
  }

  const deleteActivity = async () => {

    if (!toDelete) return

    try {

      setDeleting(true)

      const res = await fetch(`${baseUrl}/${toDelete.activity_id}`, {
        method: "DELETE",
      })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to delete activity", "error")
        return
      }

      toast(data.message, "success")

      await refresh()

    } catch (error) {

      console.error(error)
      toast("Failed to delete activity", "error")

    } finally {

      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

      {/* HEADER */}
      <div className="border-b border-gray-200 px-6 py-4 bg-[#f8f8f3] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarClock size={18} className="text-[#546512]" />
          <div>
            <h2 className="font-semibold text-gray-800">Activities</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              What was done on this case and what is scheduled.
            </p>
          </div>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={() => setModal({ open: true, editing: null })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white bg-[#546512] hover:bg-[#46530f] transition cursor-pointer"
          >
            <Plus size={16} />
            Add Activity
          </button>
        )}
      </div>

      {/* FILTERS */}
      <div className="px-6 py-4 border-b border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-2">

        <div className="relative">
          <select
            value={filters.type}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, type: e.target.value }))
            }
            className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
          >
            <option value="">All Types</option>
            {ACTIVITY_TYPES.map((type) => (
              <option key={type} value={type}>{formatText(type)}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
          >
            <option value="">All Status</option>
            {ACTIVITY_STATUSES.map((status) => (
              <option key={status} value={status}>{formatText(status)}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        <div>
          <button
            type="button"
            onClick={() => setFilters({ status: "", type: "" })}
            className="border border-gray-300 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition cursor-pointer"
          >
            <RotateCcw size={16} />
          </button>
        </div>

      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#f8f8f3] border-b border-gray-200">
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="px-6 py-4 font-semibold">Activity</th>
              <th className="px-6 py-4 font-semibold">Scheduled</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Details</th>
              {!readOnly && (
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <TableRowsSkeleton
                rows={4}
                columns={[
                  { type: "avatar" },
                  { type: "text", width: "w-32" },
                  { type: "badge" },
                  { type: "text", width: "w-40" },
                  ...(readOnly ? [] : [{ type: "actions" as const }]),
                ]}
              />

            ) : activities.length === 0 ? (

              <tr>
                <td
                  colSpan={readOnly ? 4 : 5}
                  className="px-6 py-14 text-center text-sm text-gray-400"
                >
                  No activities found
                </td>
              </tr>

            ) : (

              activities.map((activity) => {

                const overdue =
                  activity.activity_status === "UPCOMING" &&
                  !!activity.scheduled_at &&
                  new Date(activity.scheduled_at) < new Date()

                const open =
                  activity.activity_status === "UPCOMING" ||
                  activity.activity_status === "IN_PROGRESS"

                return (
                  <tr
                    key={activity.activity_id}
                    className="border-b border-gray-100 align-top hover:bg-[#fafaf7] transition"
                  >

                    <td className="px-6 py-5">
                      <p className="font-medium text-gray-800 text-sm">
                        {activity.activity_title}
                      </p>
                      <span className="inline-flex mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-700">
                        {formatText(activity.activity_type)}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-700">
                      {formatDateTime(activity.scheduled_at)}

                      {overdue && (
                        <span className="flex items-center gap-1 mt-1 text-xs font-medium text-red-600">
                          <AlertTriangle size={12} />
                          Overdue
                        </span>
                      )}

                      {activity.completed_at && (
                        <span className="block mt-1 text-xs text-gray-500">
                          Completed {formatDateTime(activity.completed_at)}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[activity.activity_status] ?? "bg-gray-100 text-gray-700"}`}
                      >
                        {formatText(activity.activity_status)}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-xs text-gray-600 space-y-1 max-w-xs">
                      {activity.location && (
                        <p className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-gray-400 shrink-0" />
                          {activity.location}
                        </p>
                      )}
                      {activity.description && (
                        <p className="line-clamp-2">{activity.description}</p>
                      )}
                      {activity.outcome && (
                        <p className="line-clamp-2">
                          <span className="font-medium text-gray-700">Outcome: </span>
                          {activity.outcome}
                        </p>
                      )}
                      <p className="text-gray-400">
                        {activity.created_by_name
                          ? `Added by ${activity.created_by_name}`
                          : ""}
                      </p>
                    </td>

                    {!readOnly && (
                      <td className="px-6 py-5">
                        <div className="flex justify-end items-center gap-2">

                          {open && (
                            <button
                              type="button"
                              title="Mark as completed"
                              onClick={() =>
                                setModal({
                                  open: true,
                                  editing: activity,
                                  preset: "COMPLETED",
                                })
                              }
                              className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-green-600 hover:text-white hover:border-green-600 transition cursor-pointer"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                          )}

                          <button
                            type="button"
                            title="Edit activity"
                            onClick={() =>
                              setModal({ open: true, editing: activity })
                            }
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition cursor-pointer"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete activity"
                            onClick={() => setToDelete(activity)}
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    )}

                  </tr>
                )
              })
            )}

          </tbody>
        </table>
      </div>

      {!readOnly && (
        <>
          <ActivityFormModal
            open={modal.open}
            editing={modal.editing}
            preset={modal.preset}
            baseUrl={baseUrl}
            onClose={() => setModal({ open: false, editing: null })}
            onSaved={refresh}
          />

          <ConfirmModal
            open={!!toDelete}
            onClose={() => {
              if (!deleting) setToDelete(null)
            }}
            onConfirm={deleteActivity}
            loading={deleting}
            variant="danger"
            title="Delete Activity"
            description={`Are you sure you want to delete "${toDelete?.activity_title ?? "this activity"}"? This action cannot be undone.`}
            confirmText="Delete Activity"
          />
        </>
      )}

    </div>
  )
}

// ---------------------------------------------------------------------------
// Add / edit form
// ---------------------------------------------------------------------------

type FormState = {
  activity_title: string
  activity_type: string
  activity_status: string
  scheduled_at: string
  completed_at: string
  location: string
  description: string
  outcome: string
  remarks: string
}

const EMPTY: FormState = {
  activity_title: "",
  activity_type: "",
  activity_status: "UPCOMING",
  scheduled_at: "",
  completed_at: "",
  location: "",
  description: "",
  outcome: "",
  remarks: "",
}

function ActivityFormModal({
  open,
  editing,
  preset,
  baseUrl,
  onClose,
  onSaved,
}: {
  open: boolean
  editing: Activity | null
  // status to start with, e.g. "COMPLETED" from the quick complete button
  preset?: string
  baseUrl: string
  onClose: () => void
  onSaved: () => void
}) {

  const router = useRouter()
  const toast = useToast()

  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  // fill the form each time the modal opens
  useEffect(() => {
    if (!open) return

    setErrors({})

    if (editing) {
      setForm({
        activity_title: editing.activity_title,
        activity_type: editing.activity_type,
        activity_status: preset ?? editing.activity_status,
        scheduled_at: toLocalInput(editing.scheduled_at),
        completed_at: toLocalInput(editing.completed_at),
        location: editing.location ?? "",
        description: editing.description ?? "",
        outcome: editing.outcome ?? "",
        remarks: editing.remarks ?? "",
      })
      return
    }

    setForm(EMPTY)
  }, [open, editing, preset])

  const change = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: "" }))
  }

  const validate = () => {

    const next: Record<string, string> = {}

    if (!form.activity_title.trim()) next.activity_title = "Title is required"
    if (!form.activity_type) next.activity_type = "Select an activity type"

    if (form.activity_status === "UPCOMING" && !form.scheduled_at) {
      next.scheduled_at = "A scheduled date is required for an upcoming activity"
    }

    setErrors(next)

    return Object.keys(next).length === 0
  }

  const submit = async () => {

    if (!validate()) return

    try {

      setSaving(true)

      const res = await fetch(
        editing ? `${baseUrl}/${editing.activity_id}` : baseUrl,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            activity_title: form.activity_title.trim(),
            activity_type: form.activity_type,
            activity_status: form.activity_status,
            scheduled_at: fromLocalInput(form.scheduled_at),
            completed_at: fromLocalInput(form.completed_at),
            location: form.location.trim(),
            description: form.description.trim(),
            outcome: form.outcome.trim(),
            remarks: form.remarks.trim(),
          }),
        }
      )

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      // keep the modal open on errors so the user can fix the form
      if (!res.ok || !data.success) {

        if (data.field) {
          setErrors((prev) => ({ ...prev, [data.field]: data.message }))
        }

        toast(data.message || "Failed to save activity", "error")
        return
      }

      if (data.message === "No changes detected") {
        toast(data.message, "info")
        onClose()
        return
      }

      toast(data.message, "success")

      onClose()
      onSaved()

    } catch (error) {

      console.error(error)
      toast("Failed to save activity", "error")

    } finally {

      setSaving(false)
    }
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={submit}
      loading={saving}
      title={editing ? "Edit Activity" : "Add Activity"}
      description="Record something done on the case, or schedule something coming up."
      icon={CalendarClock}
      submitText={editing ? "Save Changes" : "Add Activity"}
      size="lg"
    >

      <div className="grid md:grid-cols-2 gap-5">

        <div className="md:col-span-2">
          <Input
            label="Title"
            type="text"
            name="activity_title"
            value={form.activity_title}
            onChange={(e) => change("activity_title", e.target.value)}
            error={errors.activity_title}
            placeholder="e.g. Mention for directions"
            icon={Type}
          />
        </div>

        <div>
          <Select
            label="Activity Type"
            name="activity_type"
            value={form.activity_type}
            onChange={(e) => change("activity_type", e.target.value)}
            options={ACTIVITY_TYPES.map((type) => ({
              label: formatText(type),
              value: type,
            }))}
          />
          {errors.activity_type && (
            <p className="text-xs text-red-600 mt-1.5">{errors.activity_type}</p>
          )}
        </div>

        <div>
          <Select
            label="Status"
            name="activity_status"
            value={form.activity_status}
            onChange={(e) => change("activity_status", e.target.value)}
            options={ACTIVITY_STATUSES.map((status) => ({
              label: formatText(status),
              value: status,
            }))}
          />
          {errors.activity_status && (
            <p className="text-xs text-red-600 mt-1.5">{errors.activity_status}</p>
          )}
        </div>

        <Input
          label="Scheduled For"
          type="datetime-local"
          name="scheduled_at"
          value={form.scheduled_at}
          onChange={(e) => change("scheduled_at", e.target.value)}
          error={errors.scheduled_at}
          icon={CalendarClock}
        />

        {form.activity_status === "COMPLETED" ? (
          <Input
            label="Completed At (empty = now)"
            type="datetime-local"
            name="completed_at"
            value={form.completed_at}
            onChange={(e) => change("completed_at", e.target.value)}
            error={errors.completed_at}
            icon={CheckCircle2}
          />
        ) : (
          <Input
            label="Location"
            type="text"
            name="location"
            value={form.location}
            onChange={(e) => change("location", e.target.value)}
            error={errors.location}
            placeholder="Court room, office, online..."
            icon={MapPin}
          />
        )}

        {form.activity_status === "COMPLETED" && (
          <div className="md:col-span-2">
            <Input
              label="Location"
              type="text"
              name="location"
              value={form.location}
              onChange={(e) => change("location", e.target.value)}
              error={errors.location}
              placeholder="Court room, office, online..."
              icon={MapPin}
            />
          </div>
        )}

        <TextArea
          label="Description"
          value={form.description}
          onChange={(v) => change("description", v)}
          placeholder="What is this about?"
        />

        <TextArea
          label="Outcome"
          value={form.outcome}
          onChange={(v) => change("outcome", v)}
          placeholder="What happened, once done"
        />

        <div className="md:col-span-2">
          <TextArea
            label="Remarks"
            value={form.remarks}
            onChange={(v) => change("remarks", v)}
            placeholder="Anything else worth noting"
          />
        </div>

      </div>

    </FormModal>
  )
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512]/30 focus:border-[#546512]"
      />
    </div>
  )
}