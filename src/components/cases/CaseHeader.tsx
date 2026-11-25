"use client"

import {
  ArrowLeft,
  X,
  Download,
  Scale,
  Landmark,
  MapPin,
  CalendarClock,
  Folder,
  Activity,
  Gavel,
} from "lucide-react"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import StatusModal from "../ui/StatusModal"
import CaseStatusBadge from "@/components/ui/CaseStatusBadge"
import CaseStageBadge from "@/components/ui/CaseStageBadge"
import { formatText } from "@/lib/helper/formatText"
import {
  allowedStagesFor,
  allowedStatusesFor,
} from "@/lib/constants/caseWorkflow"

type Props = {
  data: any
  // the page shows the toast and reloads the case after each change
  onUpdateStatus: (status: string) => Promise<void>
  onUpdateStage: (stage: string) => Promise<void>
}

export default function CaseHeader({
  data,
  onUpdateStatus,
  onUpdateStage,
}: Props) {

  const router = useRouter()

  const [openStatusModal, setOpenStatusModal] = useState(false)
  const [openStageModal, setOpenStageModal] = useState(false)
  const [saving, setSaving] = useState(false)

  // only workflow officers change status and stage
  const canManage = !!data.permissions?.canEditWorkflow

  const stageOptions = allowedStagesFor(data.case_stage)
  const statusOptions = allowedStatusesFor(data.case_stage)

  const run = async (
    action: () => Promise<void>,
    close: () => void
  ) => {
    setSaving(true)

    try {
      await action()
    } finally {
      setSaving(false)
      close()
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">

      <div className="px-8 py-6 border-b border-gray-100">
        <div className="flex flex-col 2xl:flex-row 2xl:items-start 2xl:justify-between gap-6">

          <div className="space-y-5">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#546512] transition cursor-pointer"
            >
              <ArrowLeft size={16} />
              Back to cases
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
                <Scale size={28} className="text-[#546512]" />
              </div>

              <h1 className="text-xl font-bold text-[#1f2937]">
                REF: {data.reference_number}
                {" • "}
                CNO: {data.case_number}
              </h1>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-wrap gap-3">
            <button className="h-11 px-5 rounded-xl border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2 cursor-pointer">
              <Download size={18} />
              Export
            </button>

            <button
              onClick={() => router.back()}
              className="h-11 px-5 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 cursor-pointer"
            >
              <X size={18} />
              Close
            </button>
          </div>

        </div>
      </div>

      {/* META */}
      <div className="px-8 py-5 bg-[#fafbf7]">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          <MetaCard label="Date Filed" icon={CalendarClock}>
            {data.date_filed
              ? new Date(data.date_filed).toLocaleDateString()
              : "-"}
          </MetaCard>

          <MetaCard label="Court" icon={Landmark}>
            {data.courts ? (
              <>
                {data.courts.court_name}
                <span className="block text-xs font-normal text-gray-500">
                  {formatText(data.courts.court_type)}
                  {data.courts.location ? ` - ${data.courts.location}` : ""}
                </span>
              </>
            ) : (
              "Not set"
            )}
          </MetaCard>

          <MetaCard label="Region & Station" icon={MapPin}>
            {data.region?.region_name ?? "-"}
            <span className="block text-xs font-normal text-gray-500">
              {data.station?.station_name ?? "-"}
            </span>
          </MetaCard>

          <MetaCard label="Case Type" icon={Folder}>
            {data.cluster?.name ?? "-"}
          </MetaCard>

          <MetaCard label="Court Division" icon={Landmark}>
            {data.division?.division_name ?? "-"}
          </MetaCard>

          <MetaCard label="Case Code" icon={Folder}>
            {data.case_code?.case_code ?? "-"}
          </MetaCard>

          {/* STAGE: always shown, only clickable for workflow officers */}
          <MetaCard
            label="Stage"
            icon={Gavel}
            onClick={
              canManage && stageOptions.length > 1
                ? () => setOpenStageModal(true)
                : undefined
            }
          >
            <CaseStageBadge stage={data.case_stage} />
          </MetaCard>

          {/* STATUS */}
          <MetaCard
            label="Status"
            icon={Activity}
            onClick={
              canManage && statusOptions.length > 0
                ? () => setOpenStatusModal(true)
                : undefined
            }
          >
            <CaseStatusBadge status={data.status} />
          </MetaCard>

        </div>
      </div>

      <StatusModal
        open={openStatusModal}
        onClose={() => setOpenStatusModal(false)}
        allowedStatuses={statusOptions}
        onConfirm={(status: string) =>
          run(() => onUpdateStatus(status), () => setOpenStatusModal(false))
        }
        loading={saving}
        title="Update Case Status"
      />

      <StatusModal
        open={openStageModal}
        onClose={() => setOpenStageModal(false)}
        allowedStatuses={stageOptions}
        onConfirm={(stage: string) =>
          run(() => onUpdateStage(stage), () => setOpenStageModal(false))
        }
        loading={saving}
        title="Update Case Stage"
      />

    </div>
  )
}

function MetaCard({
  label,
  icon: Icon,
  children,
  onClick,
}: {
  label: string
  icon: any
  children: ReactNode
  // when given, the card is a button (for example to change the stage)
  onClick?: () => void
}) {

  const content = (
    <div className="flex items-center gap-3 text-left">
      <div className="w-10 h-10 shrink-0 rounded-xl bg-[#546512]/10 flex items-center justify-center">
        <Icon size={18} className="text-[#546512]" />
      </div>

      <div>
        <p className="text-xs uppercase tracking-wide text-gray-400">
          {label}
        </p>
        <div className="font-semibold text-[#1f2937] mt-1">
          {children}
        </div>
      </div>
    </div>
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={`Change ${label.toLowerCase()}`}
        className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md hover:bg-[#546512]/10 transition cursor-pointer"
      >
        {content}
      </button>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      {content}
    </div>
  )
}
