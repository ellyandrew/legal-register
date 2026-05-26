"use client"

import { useState } from "react"

import {
  CalendarClock,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Building2,
  Clock3,
  Save,
  X,
  Gavel,
} from "lucide-react"
import { formatTime12h } from "@/lib/helper/formatTime"
import { formatText } from "@/lib/helper/formatText"
import { useToast } from "../ui/Toast"
import ConfirmModal from "../ui/ConfirmModal"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

type Hearing = {
  hearing_id: number
  hearing_date: string
  hearing_time?: string | null
  next_date?: string | null
  next_time?: string | null
  remarks?: string | null
  case?: {
    court_station?: string | null
    court_level?: string | null
  }
}

type FormErrors = {
  hearing_date?: string
  hearing_time?: string
}

type Props = {
  hearings: Hearing[]
  onAddHearing: (payload: {
    hearing_date: string
    hearing_time?: string | null
    next_date?: string | null
    next_time?: string | null
    remarks?: string | null
  }) => Promise<void>

  onUpdateHearing: (
    id: number,
    payload: {
      hearing_date: string
      hearing_time?: string | null
      next_date?: string | null
      next_time?: string | null
      remarks?: string | null
    }
  ) => Promise<void>

  onDeleteHearing: (id: number) => Promise<void>
  onRefresh?: () => void
}

export default function CaseHearings({
  hearings,
  onAddHearing,
  onUpdateHearing,
  onDeleteHearing,
  onRefresh,
}: Props) {
  const { can } = usePermissions()
  const toast = useToast()
  const [showCreate, setShowCreate] = useState(false)

  const [editingId, setEditingId] = useState<number | null>(null)

  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    hearing_date: "",
    hearing_time: "",
    next_date: "",
    next_time: "",
    remarks: "",
  })

  const resetForm = () => {
    setForm({
      hearing_date: "",
      hearing_time: "",
      next_date: "",
      next_time: "",
      remarks: "",
    })

    setFormErrors({})
  }

  const validateForm = () => {

    const errors: FormErrors = {}

    if (!form.hearing_date) {
      errors.hearing_date = "Hearing date is required"
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }


  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Hearings & Court Sessions
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage hearing schedules, court appearances and outcomes
            </p>
          </div>

        {can(PERMISSIONS.CREATE_HEARING) && (
          <button
            onClick={() => {
              resetForm()
              setShowCreate(true)
            }}
            className="h-11 px-5 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 cursor-pointer"
          >
            <Plus size={18} />

            Add Hearing
          </button>
        )}
        </div>
      </div>

      {/* CREATE */}
      {showCreate && (

        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">

          <div className="flex items-center justify-between mb-6">

            <h3 className="text-lg font-semibold text-gray-800">
              Schedule Hearing
            </h3>

            <button
              onClick={() => {
                setShowCreate(false)
                resetForm()
              }}
              className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
            >
              <X size={18} />
            </button>

          </div>

          <HearingForm
            form={form}
            setForm={setForm}
            errors={formErrors}
            setErrors={setFormErrors}
          />

          <div className="flex justify-end mt-6">
          
          {can(PERMISSIONS.UPDATE_HEARING) && (
            <button
              onClick={async () => {
                if (!validateForm()) return
                try {
                  setSaving(true)
                  await onAddHearing(form)

                  resetForm()
                  setShowCreate(false)
                  onRefresh?.()
                } finally {
                  setSaving(false)
                }
              }}
              disabled={saving}
              className="h-11 px-5 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Save size={18} />

              {saving ? "Saving..." : "Save Hearing"}
            </button>
          )}
          </div>

        </div>

      )}

      {/* LIST */}
      <div className="space-y-5">

        {hearings.length === 0 ? (

          <div className="bg-white border border-gray-200 rounded-3xl p-14 shadow-sm text-center">

            <CalendarClock
              size={46}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-5 text-lg font-semibold text-gray-700">
              No Hearings Scheduled
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add upcoming court sessions and hearing schedules
            </p>

          </div>

        ) : (

          hearings.map((item) => {

            const editing = editingId === item.hearing_id

            return (

              <div
                key={item.hearing_id}
                className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden"
              >

                {/* TOP */}
                <div className="p-6 border-b border-gray-100">

                  <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-6">

                    <div className="flex items-start gap-4">

                      <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center">

                        <Gavel
                          size={24}
                          className="text-[#546512]"
                        />

                      </div>

                      <div>

                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-xl font-semibold text-gray-800">
                            {new Date(
                              item.hearing_date
                            ).toLocaleDateString()}

                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-5 mt-4 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Building2 size={16} />
                            {formatText(item.case?.court_level || "Court level pending")}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={16} />
                            {formatText(item.case?.court_station || "Venue pending")}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">

                      {!editing ? (
                        <>
                          {can(PERMISSIONS.UPDATE_HEARING) && (
                          <button
                            onClick={() => {
                              setEditingId(item.hearing_id)

                              setForm({
                                hearing_date: item.hearing_date?.slice(0, 10) || "",
                                hearing_time: item.hearing_time || "",
                                next_date: item.next_date?.slice(0, 10) || "",
                                next_time: item.next_time || "",
                                remarks: item.remarks || ""
                              })
                            }}
                            className="h-11 px-4 rounded-xl border border-gray-300 hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2 cursor-pointer"
                          >
                            <Pencil size={16} />

                            Edit
                          </button>
                          )}

                        {can(PERMISSIONS.DELETE_HEARING) && (
                          <button
                            onClick={() => {
                              setConfirmDelete(item.hearing_id)
                              // onRefresh?.()
                            }}
                            className="h-11 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition flex items-center gap-2 cursor-pointer"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        )}
                        </>
                      ) : (
                        <>
                          <button
                            disabled={saving}
                            onClick={async () => {
                              if (!validateForm()) return

                              try {
                                setSaving(true)
                                await onUpdateHearing(
                                  item.hearing_id,
                                  form
                                )

                                setEditingId(null)
                                resetForm()
                                onRefresh?.()

                                // toast("Hearing updated successfully", "success")
                              } finally {
                                setSaving(false)
                              }
                            }}
                            className="h-11 px-4 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 cursor-pointer"
                          >
                            <Save size={16} />
                            {saving ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            onClick={() => {
                              setEditingId(null)
                              resetForm()
                            }}
                            className="h-11 px-4 rounded-xl border border-gray-300 hover:bg-gray-100 transition flex items-center gap-2 cursor-pointer"
                          >
                            <X size={16} />

                            Cancel
                          </button>
                        </>
                      )}

                    </div>
                  </div>
                </div>

                {/* BODY */}
                <div className="p-6">

                  {editing ? (

                    <HearingForm
                      form={form}
                      setForm={setForm}
                      errors={formErrors}
                      setErrors={setFormErrors}
                    />

                  ) : (

                    <div className="grid md:grid-cols-2 gap-6">
                      <InfoCard
                        icon={Clock3}
                        label="Hearing Time"
                        value={formatTime12h(item.hearing_time)}
                      />
                      <InfoCard
                        icon={Clock3}
                        label="Next Hearing"
                        value={
                          item.next_date
                            ? `${new Date(item.next_date).toLocaleDateString()} • ${formatTime12h(item.next_time)}`
                            : "Next hearing details not set"
                        }
                      />
                      <InfoCard
                        icon={FileTextIcon}
                        label="Remarks / Outcome"
                        value={item.remarks || "No remarks or outcome provided"}
                        span={2}
                      />
                    </div>
                  )}

                  {!editing && item.remarks && (
                    <div className="mt-6 border border-gray-200 rounded-2xl p-5 bg-gray-50">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Remarks
                      </p>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {item.remarks}
                      </p>
                    </div>
                  )}

                </div>
              </div>
            )
          })

        )}

      </div>

      {/* Delete Hearing */}
      <ConfirmModal
        open={!!confirmDelete}
        onClose={() =>
          setConfirmDelete(null)
        }
        title="Delete Hearing"
        description="This hearing will be permanently deleted."
        loading={!!deletingId}
        variant="danger"
        onConfirm={async () => {
          if (!confirmDelete) return

          try {
            setDeletingId(confirmDelete)

            await onDeleteHearing(confirmDelete)

            setConfirmDelete(null)
          } finally {
            setDeletingId(null)
          }
        }}
      />

    </div>
  )
}

function HearingForm({
  form,
  setForm,
  errors,
  setErrors
}: any) {

  return (
    <div className="grid md:grid-cols-2 gap-5">

      <Input
        label="Hearing Date"
        type="date"
        value={form.hearing_date}
        onChange={(v: string) => {
          setForm((p: any) => ({
            ...p,
            hearing_date: v,
          }))

          setErrors((prev: FormErrors) => ({
            ...prev,
            hearing_date: "",
          }))
        }}
        error={errors?.hearing_date}
      />

      <Input
        label="Hearing Time"
        type="time"
        value={form.hearing_time}
        onChange={(v: string) =>
          setForm((p: any) => ({
            ...p,
            hearing_time: v,
          }))
        }
      />

      <Input
        label="Next Hearing Date"
        type="date"
        value={form.next_date}
        onChange={(v: string) =>
          setForm((p: any) => ({
            ...p,
            next_date: v,
          }))
        }
      />

      <Input
        label="Next Hearing Time"
        type="time"
        value={form.next_time}
        onChange={(v: string) =>
          setForm((p: any) => ({
            ...p,
            next_time: v,
          }))
        }
      />

      <TextArea
        label="Remarks"
        value={form.remarks}
        onChange={(v: string) =>
          setForm((p: any) => ({
            ...p,
            remarks: v,
          }))
        }
      />

    </div>
  )
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  error
}: any) {

  return (
    <div>

      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-11 rounded-xl border px-4 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white 
            ${error ? "border-red-500" : "border-gray-300"}
          `}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

function TextArea({
  label,
  value,
  onChange,
}: any) {

  return (
    <div>

      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#546512] resize-none bg-white"
      />

    </div>
  )
}

function InfoCard({
  icon: Icon,
  label,
  value,
  span = 1,
}: any) {

  return (
    <div
      className={`border border-gray-200 rounded-2xl p-5
        ${span === 2 ? "md:col-span-2" : ""}
        ${span === 3 ? "md:col-span-3" : ""}
      `}
    >

      <div className="flex items-center gap-3 mb-3">

        <div className="w-10 h-10 rounded-xl bg-[#546512]/10 flex items-center justify-center">

          <Icon
            size={18}
            className="text-[#546512]"
          />

        </div>

        <p className="text-sm text-gray-500">
          {label}
        </p>

      </div>

      <p className="font-semibold text-gray-800">
        {value}
      </p>

    </div>
  )
}

function FileTextIcon(props: any) {
  return <CalendarClock {...props} />
}