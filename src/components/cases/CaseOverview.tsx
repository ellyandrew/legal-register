"use client"

import { useState } from "react"
import type { ReactNode } from "react"
import {
  Pencil,
  UserPlus,
  UserCog,
  LoaderCircle,
  Scale,
  Landmark,
  Building2,
  User2,
  CalendarClock,
  FileText,
  Folder,
  Link2,
  Clock3,
} from "lucide-react"

import CaseDetailsStep from "./CaseDetailsStep"
import { formatText } from "@/lib/helper/formatText"
import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { useToast } from "@/components/ui/Toast"

type Props = {
  data: any
  // reload the case after a change
  onRefresh: () => void
}

export default function CaseOverview({ data, onRefresh }: Props) {

  const [editing, setEditing] = useState(false)
  const { can } = usePermissions()
  const toast = useToast()
  const canAssign = can(PERMISSIONS.ASSIGN_CASE)
  const [assignmentOpen, setAssignmentOpen] = useState(false)
  const [officers, setOfficers] = useState<any[]>([])
  const [selectedOfficer, setSelectedOfficer] = useState("")
  const [assignmentLoading, setAssignmentLoading] = useState(false)
  const [assignmentSaving, setAssignmentSaving] = useState(false)
  const [assignmentError, setAssignmentError] = useState("")

  // clerks and records officers (decided by the API, sent as permissions)
  const canEdit = !!data.permissions?.canEditRecords

  const openAssignment = async () => {
    setAssignmentOpen(true)
    setAssignmentError("")
    setAssignmentLoading(true)
    try {
      const response = await fetch(`/api/cases/details/${data.public_id}/assignment`)
      
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Could not load legal officers.")
      setOfficers(payload.officers || [])
      const currentId = data.assignedTo?.user_id?.toString() || ""
      setSelectedOfficer((payload.officers || []).some((officer: any) => officer.user_id === currentId) ? currentId : "")
    } catch (error) {
      setAssignmentError(error instanceof Error ? error.message : "Could not load legal officers.")
    } finally {
      setAssignmentLoading(false)
    }
  }

  const saveAssignment = async () => {
    if (!selectedOfficer) return
    setAssignmentSaving(true)
    setAssignmentError("")
    try {
      const response = await fetch(`/api/cases/details/${data.public_id}/assignment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedToId: selectedOfficer }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Could not assign this case.")

      if (payload.emailNotifications?.failed > 0) {
        toast(
          "Case assignment saved, but one or more notification emails failed to send.",
          "warning",
        )
      } else if (payload.emailNotifications?.sent > 0) {
        toast("Case assignment saved and notification email sent.", "success")
      } else {
        toast("This officer is already assigned. No email was sent.", "info")
      }

      setAssignmentOpen(false)
      onRefresh()
    } catch (error) {
      setAssignmentError(error instanceof Error ? error.message : "Could not assign this case.")
    } finally {
      setAssignmentSaving(false)
    }
  }

  // EDIT MODE: the same form used when registering the case
  if (editing) {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm px-8 py-6">
          <h2 className="text-xl font-bold text-[#1f2937]">
            Edit Case Details
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            The reference number cannot be changed. Every change is logged.
          </p>
        </div>

        <CaseDetailsStep
          initial={data}
          submitLabel="Save Changes"
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            onRefresh()
          }}
        />
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-3xl shadow-sm">

      {/* HEADER */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200">
        <div>
          <h2 className="text-xl font-bold text-[#1f2937]">
            Case Details
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Core case record information
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            {editing && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-11 px-5 rounded-xl border border-gray-300 text-gray-700 flex items-center gap-2 cursor-pointer"
              >
                Cancel
              </button>
            )}

            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="h-11 px-5 rounded-xl bg-[#546512] text-white flex items-center gap-2 cursor-pointer"
              >
                <Pencil size={18} />
                Edit Details
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-8 space-y-8">

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">

          <InfoCard icon={FileText} label="Reference Number">
            {data.reference_number}
          </InfoCard>

          <InfoCard icon={Scale} label="Case Number">
            {data.case_number}
          </InfoCard>

          <InfoCard icon={Folder} label="Case Type">
            {data.cluster?.name}
          </InfoCard>

          <InfoCard icon={Landmark} label="Court Division">
            {data.division?.division_name ?? "Not set"}
          </InfoCard>

          <InfoCard icon={Folder} label="Case Code">
            {data.case_code?.case_code ?? "Not set"}
          </InfoCard>

          <InfoCard icon={Landmark} label="Court">
            {data.courts && (
              <>
                {data.courts.court_name}
                <span className="block text-xs font-normal text-gray-500 mt-0.5">
                  {formatText(data.courts.court_type)}
                  {data.courts.location ? ` - ${data.courts.location}` : ""}
                </span>
              </>
            )}
          </InfoCard>

          <InfoCard icon={CalendarClock} label="Date Filed">
            {data.date_filed &&
              new Date(data.date_filed).toLocaleDateString()}
          </InfoCard>

          <InfoCard icon={Link2} label="Related Case">
            {data.related_case?.reference_number}
          </InfoCard>

          <div className="md:col-span-2 xl:col-span-3">
            <InfoCard icon={Scale} label="Cause of Action">
              {data.cause_of_action}
            </InfoCard>
          </div>

        </div>

        {/* READ ONLY META */}
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">

          <MiniInfo icon={Building2} label="Region">
            {data.region?.region_name}
          </MiniInfo>

          <MiniInfo icon={Building2} label="Station">
            {data.station?.station_name}
          </MiniInfo>

          <MiniInfo icon={User2} label="Assigned Officer">
            <div className="flex flex-wrap items-center gap-2">
              <span>{data.assignedTo?.full_name || "Unassigned"}</span>
              {canAssign && (
                <button
                  type="button"
                  onClick={() => void openAssignment()}
                  className="inline-flex items-center gap-1 rounded-lg cursor-pointer border border-[#546512]/30 px-2.5 py-1 text-xs font-medium text-[#546512] hover:bg-[#546512]/5"
                >
                  {data.assignedTo ? <UserCog size={14} /> : <UserPlus size={14} />}
                  {data.assignedTo ? "Reassign" : "Assign"}
                </button>
              )}
            </div>
          </MiniInfo>

          <MiniInfo icon={User2} label="Registered By">
            {data.createdBy?.full_name}
            {data.createdAt && (
              <span className="block text-xs font-normal text-gray-500 mt-0.5">
                <Clock3 size={11} className="inline mr-1" />
                {new Date(data.createdAt).toLocaleDateString()}
              </span>
            )}
          </MiniInfo>

        </div>

      </div>

      {assignmentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={event => { if (event.target === event.currentTarget && !assignmentSaving) setAssignmentOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="assign-case-title" className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-gray-200 px-6 py-5">
              <h2 id="assign-case-title" className="text-lg font-semibold text-gray-900">{data.assignedTo ? "Reassign Case" : "Assign Case"}</h2>
              <p className="mt-1 text-sm text-gray-500">Select an active Legal Officer in {data.region?.region_name || "the case region"}.</p>
            </div>
            <div className="space-y-4 p-6">
              <label className="block text-sm font-medium text-gray-700" htmlFor="case-legal-officer">Legal Officer
                <select id="case-legal-officer" value={selectedOfficer} onChange={event => setSelectedOfficer(event.target.value)} disabled={assignmentLoading || assignmentSaving} className="mt-2 h-12 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm outline-none focus:border-[#546512] disabled:bg-gray-50">
                  <option value="">Select a legal officer</option>
                  {officers.map(officer => <option key={officer.user_id} value={officer.user_id}>{officer.full_name}{officer.station?.station_name ? ` — ${officer.station.station_name}` : ""}</option>)}
                </select>
              </label>
              {!assignmentLoading && officers.length === 0 && <p className="text-sm text-amber-700">No active Legal Officers are assigned to this region.</p>}
              {assignmentError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{assignmentError}</p>}
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
              <button type="button" onClick={() => setAssignmentOpen(false)} disabled={assignmentSaving} className="h-10 rounded-xl border border-gray-300 px-4 text-sm">Cancel</button>
              <button type="button" onClick={() => void saveAssignment()} disabled={!selectedOfficer || assignmentLoading || assignmentSaving} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#546512] px-4 text-sm font-medium text-white disabled:opacity-50">
                {assignmentSaving && <LoaderCircle size={15} className="animate-spin" />}
                {data.assignedTo ? "Save Reassignment" : "Assign Case"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function InfoCard({
  icon: Icon,
  label,
  children,
}: {
  icon: any
  label: string
  children?: ReactNode
}) {
  return (
    <div className="border border-gray-200 rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <Icon size={18} className="text-[#546512]" />
        <p className="text-sm text-gray-500">{label}</p>
      </div>

      <div className="font-semibold text-[#1f2937]">
        {children || "-"}
      </div>
    </div>
  )
}

function MiniInfo({
  icon: Icon,
  label,
  children,
}: {
  icon: any
  label: string
  children?: ReactNode
}) {
  return (
    <div className="bg-[#fafbf7] border rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <Icon size={18} className="text-[#546512]" />

        <div>
          <p className="text-xs text-gray-400 uppercase">{label}</p>

          <div className="font-semibold text-[#1f2937]">
            {children || "-"}
          </div>
        </div>
      </div>
    </div>
  )
}
