"use client"

import { useEffect, useState, useMemo } from "react"

import {
  Save,
  Pencil,
  X,
  Scale,
  Landmark,
  Building2,
  User2,
  CalendarClock,
  FileText,
  Loader2,
  PawPrint,
  ShieldAlert,
} from "lucide-react"
import { useToast } from "../ui/Toast"
import CaseTypeBadge from "@/components/ui/CaseTypeBadge"
import { formatText } from "@/lib/helper/formatText"

type Props = {
  data: any
  onRefresh: () => void
}

export default function CaseOverview({
  data,
  onRefresh,
}: Props) {
  const toast = useToast()
  const [initialForm, setInitialForm] = useState<any>(null)
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    case_number: "",
    reference_number: "",
    primary_party: "",
    court_station: "",
    date_filed: "",

    cause_of_action: "",

    incident_type: "",
    wildlife_species: "",
    nature_of_claim: "",
    claimant_id: "",
  })

  useEffect(() => {
    if (!data) return

    const formatted = {
      case_number: data.case_number || "",
      reference_number: data.reference_number || "",
      primary_party: data.primary_party || "",
      court_station: data.court_station || "",
      date_filed: data.date_filed
        ? data.date_filed.slice(0, 10)
        : "",
      cause_of_action: data.cause_of_action || "",
      incident_type: data.incident_type || "",
      wildlife_species: data.wildlife_species || "",
      nature_of_claim: data.nature_of_claim || "",
      claimant_id: data.claimant_id || "",
    }

    setForm(formatted)
    setInitialForm(formatted)
  }, [data])


  const hasChanges = useMemo(() => {
    if (!initialForm) return false
    return JSON.stringify(form) !== JSON.stringify(initialForm)
  }, [form, initialForm])


  async function saveChanges() {
    try {
      setSaving(true)

      const res = await fetch(
        `/api/cases/edit/${data.case_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(form),
        }
      )
      const result = await res.json()

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to update case details")
      }

      setEditMode(false)

      toast(result.message, "success")

      onRefresh()
    } catch (error: any) {
      toast(error.message || "Failed to update case", "error")
    } finally {
      setSaving(false)
    }
  }

  const canEdit = data.permissions?.canEditRecords || data.permissions?.canClerkEdit

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="bg-white border rounded-3xl shadow-sm">
        <div className="flex items-center justify-between px-8 py-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-[#1f2937]">
              Case Details
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Core case record
              information
            </p>
          </div>

          {!editMode ? (

            canEdit  && (
            <button
              onClick={() =>
                setEditMode(true)
              }
              className="h-11 px-5 rounded-xl bg-[#546512] text-white flex items-center gap-2 cursor-pointer"
            >
              <Pencil size={18} />
              Edit Details
            </button>
            )
          ) : (
            <div className="flex gap-3">
              <button
                onClick={() =>
                  setEditMode(false)
                }
                className="h-11 px-5 rounded-xl border flex items-center gap-2 cursor-pointer"
              >
                <X size={18} />
                Cancel
              </button>

              {hasChanges && (
                <button
                  onClick={saveChanges}
                  disabled={saving}
                  className="h-11 px-5 rounded-xl bg-[#546512] text-white flex items-center gap-2 cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  Save Changes
                </button>
              )}
            </div>
          )}
        </div>

        <div className="p-8 space-y-8">

          {/* EDITABLE GRID */}
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">

            <InfoCard
              icon={Scale}
              label="Case Number"
              value={form.case_number}
              editMode={editMode}
              onChange={(v: string) =>
                setForm(prev => ({
                  ...prev,
                  case_number: v,
                }))
              }
            />

            <InfoCard
              icon={FileText}
              label="Reference Number"
              value={
                form.reference_number
              }
              editMode={editMode}
              onChange={(v: string) =>
                setForm(prev => ({
                  ...prev,
                  reference_number:
                    v,
                }))
              }
            />

            <InfoCard
              icon={User2}
              label="Primary Party"
              value={form.primary_party}
              editMode={editMode}
              onChange={(v: string) =>
                setForm(prev => ({
                  ...prev,
                  primary_party: v,
                }))
              }
            />

            <InfoCard
              icon={Landmark}
              label="Court Station"
              value={form.court_station}
              editMode={editMode}
              onChange={(v: string) =>
                setForm(prev => ({
                  ...prev,
                  court_station: v,
                }))
              }
            />

            <InfoCard
              icon={CalendarClock}
              label="Date Filed"
              value={form.date_filed}
              type="date"
              editMode={editMode}
              onChange={(v: string) =>
                setForm(prev => ({
                  ...prev,
                  date_filed: v,
                }))
              }
            />

            {data.case_type ===
              "LITIGATION_CASE" && (
                <InfoCard
                  icon={Scale}
                  label="Cause of Action"
                  value={
                    form.cause_of_action
                  }
                  editMode={editMode}
                  onChange={(
                    v: string
                  ) =>
                    setForm(prev => ({
                      ...prev,
                      cause_of_action:
                        v,
                    }))
                  }
                />
              )}

            {data.case_type ===
              "WILDLIFE_DAMAGE_CLAIM" && (
                <>
                  <InfoCard
                    icon={ShieldAlert}
                    label="Incident Type"
                    value={form.incident_type}
                    editMode={editMode}
                    onChange={(v: string) =>
                      setForm(prev => ({
                        ...prev,
                        incident_type: v,
                      }))
                    }
                    options={[
                      {
                        label: "Crop Destruction",
                        value: "CROP_DESTRUCTION",
                      },
                      {
                        label: "Livestock Predation",
                        value: "LIVESTOCK_PREDATION",
                      },
                      {
                        label: "Human Injury",
                        value: "HUMAN_INJURY",
                      },
                      {
                        label: "Human Fatality",
                        value: "HUMAN_FATALITY",
                      },
                      {
                        label: "Property Damage",
                        value: "PROPERTY_DAMAGE",
                      },
                    ]}
                  />

                  <InfoCard
                    icon={PawPrint}
                    label="Species"
                    value={
                      form.wildlife_species
                    }
                    editMode={
                      editMode
                    }
                    onChange={(
                      v: string
                    ) =>
                      setForm(
                        prev => ({
                          ...prev,
                          wildlife_species:
                            v,
                        })
                      )
                    }
                  />

                  <InfoCard
                    icon={FileText}
                    label="Nature of Claim"
                    value={
                      form.nature_of_claim
                    }
                    editMode={
                      editMode
                    }
                    onChange={(
                      v: string
                    ) =>
                      setForm(
                        prev => ({
                          ...prev,
                          nature_of_claim:
                            v,
                        })
                      )
                    }
                  />
                </>
              )}
          </div>

          {/* READ ONLY META */}
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">

            <MiniInfo
              icon={Building2}
              label="Region"
              value={
                data.region
                  ?.region_name
              }
            />

            <MiniInfo
              icon={Building2}
              label="Station"
              value={
                data.station
                  ?.station_name
              }
            />

            <MiniInfo
              icon={User2}
              label="Assigned Officer"
              value={
                data.assignedTo
                  ?.full_name
              }
            />

            <MiniInfo
              icon={Landmark}
              label="Cluster"
              value={
                data.cluster?.name
              }
            />
          </div>

          <div className="flex justify-between items-center border-t pt-6">

            <CaseTypeBadge
              type={data.case_type}
            />

            <p className="text-sm text-gray-500">
              Court Level:{" "}
              <span className="font-semibold text-[#1f2937]">
                {
                  formatText(data.court_level)
                }
              </span>
            </p>

          </div>

        </div>
      </div>
    </div>
  )
}

/* ---------------- */

function InfoCard({
  icon: Icon,
  label,
  value,
  editMode,
  onChange,
  type = "text",
  options,
}: any) {
  return (
    <div className="border rounded-2xl p-5">

      <div className="flex items-center gap-3 mb-4">
        <Icon
          size={18}
          className="text-[#546512]"
        />

        <p className="text-sm text-gray-500">
          {label}
        </p>
      </div>

      {editMode ? (
        options ? (
          <select
            value={value || ""}
            onChange={(e) =>
              onChange(e.target.value)
            }
            className="w-full rounded-lg border border-gray-300 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512] px-4"
          >
            <option value="">
              Select {label}
            </option>

            {options.map((opt: any) => (
              <option
                key={opt.value}
                value={opt.value}
              >
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            value={value || ""}
            onChange={(e) =>
              onChange(e.target.value)
            }
            className="w-full rounded-lg border border-gray-300 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512] px-4"
          />
        )
      ) : (
        <p className="font-semibold text-[#1f2937]">
          {value || "-"}
        </p>
      )}
    </div>
  )
}

function MiniInfo({
  icon: Icon,
  label,
  value,
}: any) {
  return (
    <div className="bg-[#fafbf7] border rounded-2xl p-5">

      <div className="flex items-center gap-3">

        <Icon
          size={18}
          className="text-[#546512]"
        />

        <div>
          <p className="text-xs text-gray-400 uppercase">
            {label}
          </p>

          <p className="font-semibold text-[#1f2937]">
            {value || "-"}
          </p>
        </div>

      </div>
    </div>
  )
}