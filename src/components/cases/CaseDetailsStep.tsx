"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Save,
  FileText,
  Landmark,
  MapPin,
  Scale,
  Calendar,
  Link2,
} from "lucide-react"

import Input from "@/components/forms/Input"
import CourtSelect from "@/components/forms/CourtSelect"
import ClusterSelect from "@/components/forms/ClusterSelect"
import RegionStationSelect from "@/components/forms/RegionStationSelect"
import CaseClassificationSelect, { type CaseClassification } from "@/components/forms/CaseClassificationSelect"

import { useToast } from "@/components/ui/Toast"

export type CaseDetails = {
  public_id: string
  reference_number: string
  case_number: string
  cause_of_action: string | null
  date_filed: string
  status: string
  cluster_id: number | null
  region_id: number
  station_id: number
  courts: {
    court_id: number
    court_name: string
    court_type: string
  } | null
  division_id: number | null
  case_code_id: number | null
  related_case: { reference_number: string } | null
  _count: {
    parties: number
    attachments: number
  }
}

type Props = {
  // pass the loaded draft to edit it, leave empty to create a new case
  initial?: CaseDetails | null
  onSaved: (publicId: string) => void
  // button text, default "Save & Continue"
  submitLabel?: string
  // shows a Cancel button when given (used when editing a registered case)
  onCancel?: () => void
}

type FormType = {
  caseNumber: string
  causeOfAction: string
  dateFiled: string
  relatedCaseReference: string
}

type FormErrors = Partial<Record<keyof FormType, string>>

// API field name -> form field name
const FIELD_MAP: Record<string, keyof FormType> = {
  case_number: "caseNumber",
  cause_of_action: "causeOfAction",
  date_filed: "dateFiled",
  related_case_reference: "relatedCaseReference",
}

export default function CaseDetailsStep({ initial, onSaved, submitLabel, onCancel, }: Props) {

  const router = useRouter()
  const toast = useToast()

  const isEdit = !!initial

  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})

  // The wizard mounts this step after the draft has loaded,
  // so the saved values are available for the first render.
  const [form, setForm] = useState<FormType>({
    caseNumber: initial?.case_number ?? "",
    causeOfAction: initial?.cause_of_action ?? "",
    dateFiled: initial?.date_filed?.slice(0, 10) ?? "",
    relatedCaseReference: initial?.related_case?.reference_number ?? "",
  })

  const [courtType, setCourtType] = useState(
    initial?.courts?.court_type ?? ""
  )
  const [court, setCourt] = useState<{
    court_id: number
    court_type: string
    court_name: string
  } | null>(
    initial?.courts
      ? {
          court_id: initial.courts.court_id,
          court_type: initial.courts.court_type,
          court_name: initial.courts.court_name,
        }
      : null
  )
  const [classification, setClassification] = useState<CaseClassification | null>(
    initial?.division_id && initial.case_code_id
      ? { division_id: initial.division_id, case_code_id: initial.case_code_id }
      : null
  )
  const [classificationError, setClassificationError] = useState("")

  const handleClassificationChange = useCallback(
    (value: CaseClassification | null) => {
      setClassification(value)
      setClassificationError("")
    },
    []
  )

  const handleCourtTypeChange = useCallback((value: string) => {
    setCourtType(value)
    setCourt(null)
  }, [])

  const handleCourtChange = useCallback(
    (value: {
      court_id: number
      court_type: string
      court_name: string
    } | null) => {
      setCourt(value)
    },
    []
  )

  const [cluster, setCluster] = useState<{ cluster_id: number } | null>(
    initial?.cluster_id ? { cluster_id: initial.cluster_id } : null
  )

  const [regionId, setRegionId] = useState<{ region_id: number } | null>(
    initial ? { region_id: initial.region_id } : null
  )

  const [stationId, setStationId] = useState<{ station_id: number } | null>(
    initial ? { station_id: initial.station_id } : null
  )

  const resetKey = 0

  const handleChange = <K extends keyof FormType>(
    key: K,
    value: FormType[K]
  ) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  const validate = () => {

    const newErrors: FormErrors = {}

    if (!form.caseNumber.trim()) {
      newErrors.caseNumber = "Case number is required"
    }

    if (!form.causeOfAction.trim()) {
      newErrors.causeOfAction = "Cause of action is required"
    }

    if (!form.dateFiled) {
      newErrors.dateFiled = "Date filed is required"
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const submit = async () => {

    if (!validate()) return

    if (!cluster?.cluster_id) {
      toast("No case type selected", "error")
      return
    }

    if (!regionId?.region_id) {
      toast("No region selected", "error")
      return
    }

    if (!stationId?.station_id) {
      toast("No station selected", "error")
      return
    }

    if (!classification) {
      setClassificationError("Court division and case code are required")
      toast("Select a court division and case code", "error")
      return
    }

    try {

      setSaving(true)

      const res = await fetch(
        isEdit
          ? `/api/cases/file-case/${initial!.public_id}`
          : "/api/cases/file-case/create",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            case_number: form.caseNumber.trim(),
            cause_of_action: form.causeOfAction.trim(),
            date_filed: form.dateFiled,
            related_case_reference: form.relatedCaseReference.trim(),
            court_id: court?.court_id ?? null,
            division_id: classification.division_id,
            case_code_id: classification.case_code_id,
            cluster_id: cluster.cluster_id,
            region_id: regionId.region_id,
            station_id: stationId.station_id,
          }),
        }
      )

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {

        // show the message under the field it belongs to, when there is one
        const field = FIELD_MAP[data.field]

        if (field) {
          setErrors(prev => ({ ...prev, [field]: data.message }))
        }

        toast(data.message || "Failed to save case details", "error")
        return
      }

      toast(data.message || "Case details saved", "success")

      onSaved(data.data.public_id)

    } catch (error) {

      console.error(error)

      toast("Failed to save case details", "error")

    } finally {

      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* COURT DETAILS */}
      <div className="bg-white border rounded-2xl overflow-hidden">
        <div className="border-b px-6 py-4 bg-[#f8f8f3]">
          <div className="flex items-center gap-2">
            <Landmark size={18} className="text-[#546512]" />
            <h2 className="font-semibold text-gray-800">
              Court Information
            </h2>
          </div>
        </div>

        <div className="p-6 grid md:grid-cols-2 xl:grid-cols-3 gap-5">

          {/* COURT TYPE + COURT */}
          <div className="space-y-2 col-span-2">
            <CourtSelect
              label=""
              courtType={courtType}
              courtId={court?.court_id}
              onCourtTypeChange={handleCourtTypeChange}
              onChange={handleCourtChange}
              // resetKey={resetKey}
            />
          </div>

          {/* CASE NUMBER */}
          <div className="space-y-2">
            <Input
              label="Case Number"
              icon={FileText}
              type="text"
              name="caseNumber"
              placeholder="Enter court case number"
              value={form.caseNumber}
              onChange={(e) => handleChange("caseNumber", e.target.value)}
              error={errors.caseNumber}
            />
          </div>

        </div>
      </div>

      {/* CASE INFORMATION */}
      <div className="bg-white border rounded-2xl overflow-hidden">

        <div className="border-b px-6 py-4 bg-[#f8f8f3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-[#546512]" />
            <h2 className="font-semibold text-gray-800">
              Case Information
            </h2>
          </div>

          {/* the reference number is generated by the server */}
          {initial && (
            <span className="text-xs font-medium text-[#546512] bg-[#546512]/10 px-3 py-1 rounded-full">
              Reference {initial.reference_number}
            </span>
          )}
        </div>

        <div className="p-6 grid md:grid-cols-2 xl:grid-cols-3 gap-5">

          {/* CASE TYPE (cluster) */}
          <div className="space-y-2 md:col-span-2 xl:col-span-1">
            <ClusterSelect
              label="Case Type"
              value={cluster?.cluster_id ?? null}
              onChange={setCluster}
              // resetKey={resetKey}
            />
          </div>

          <div className="space-y-2 md:col-span-2 xl:col-span-2">
            <CaseClassificationSelect
              courtType={courtType}
              value={classification}
              onChange={handleClassificationChange}
              error={classificationError}
            />
          </div>

          {/* CAUSE OF ACTION */}
          <div className="space-y-2">
            <Input
              label="Cause of Action"
              name="causeOfAction"
              placeholder="e.g Breach of Contract, Negligence"
              value={form.causeOfAction}
              onChange={(e) => handleChange("causeOfAction", e.target.value)}
              icon={Scale}
              error={errors.causeOfAction}
            />
          </div>

          {/* DATE FILED */}
          <div className="space-y-2">
            <Input
              label="Date Filed"
              name="dateFiled"
              type="date"
              value={form.dateFiled}
              onChange={(e) => handleChange("dateFiled", e.target.value)}
              icon={Calendar}
              error={errors.dateFiled}
            />
          </div>

          {/* RELATED CASE (optional) */}
          <div className="space-y-2">
            <Input
              label="Related Case Reference (optional)"
              name="relatedCaseReference"
              placeholder="e.g 114.5080"
              value={form.relatedCaseReference}
              onChange={(e) =>
                handleChange("relatedCaseReference", e.target.value)
              }
              icon={Link2}
              error={errors.relatedCaseReference}
            />
          </div>

        </div>
      </div>

      {/* LOCATION */}
      <div className="bg-white border rounded-2xl overflow-hidden">
        <div className="border-b px-6 py-4 bg-[#f8f8f3]">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-[#546512]" />
            <h2 className="font-semibold text-gray-800">
              Region & Station Details
            </h2>
          </div>
        </div>

        <div className="p-6 grid md:grid-cols-1 gap-5">
          <div className="space-y-2">
            <RegionStationSelect
              label=""
              regionValue={regionId?.region_id}
              stationValue={stationId?.station_id}
              onRegionChange={(region) => { setRegionId(region) }}
              onStationChange={(station) => { setStationId(station) }}
              // resetKey={resetKey}
            />
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl transition text-white
            ${saving
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-[#546512] hover:bg-[#46530f] cursor-pointer"
            }`}
        >
          <Save size={18} />

          {saving ? "Saving..." : "Save & Continue"}
        </button>
      </div>

    </div>
  )
}
