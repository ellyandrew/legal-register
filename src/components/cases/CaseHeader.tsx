"use client"

import {
  ArrowLeft,
  X,
  Download,
  Save,
  RefreshCcw,
  Scale,
  User2,
  Building2,
  Folder,
  CalendarClock,
  Clock3, Activity, Gavel
} from "lucide-react"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { useToast } from "../ui/Toast"

import StatusModal from "../ui/StatusModal"
import CaseStatusBadge from "@/components/ui/CaseStatusBadge"
import CaseStageBadge from "@/components/ui/CaseStageBadge"
import CaseTypeBadge from "@/components/ui/CaseTypeBadge"

type Props = {
  data: any
  onUpdateStatus: (status: string) => Promise<void>
  onUpdateStage: (stage: string) => Promise<void>
  onRefresh: () => void
}

export default function CaseHeader({
  data,
  onRefresh,
  onUpdateStatus,
  onUpdateStage
}: Props) {
  const router = useRouter()
  const toast = useToast()
  const [openStatusModal, setOpenStatusModal] = useState(false)
  const [openStageModal, setOpenStageModal] = useState(false)
  const [loadingStatus, setLoadingStatus] = useState(false)

  // ---------------- Manage status and stage ----------------
  const isPending = data?.case_stage === "PENDING"
  const isEditing = data?.case_stage === "EDIT"
  const isFiled = data?.case_stage === "FILED"
  const isMention = data?.case_stage === "MENTION"
  const isHearing = data?.case_stage === "HEARING"
  const isJudgment = data?.case_stage === "JUDGMENT"
  const isClosed = data?.case_stage === "CLOSED"


  let allowedStatuses: string[] = []

  if (isPending || isEditing) {
    allowedStatuses = ["ACTIVE_PRE_TRIAL"]
  }
  else if (isFiled) {
    allowedStatuses = ["ACTIVE_PRE_TRIAL", "SETTLED"]
  }
  else if (isMention) {
    allowedStatuses = ["ACTIVE_PRE_TRIAL", "SETTLED"]
  }
  else if (isHearing) {
    allowedStatuses = ["ACTIVE_HEARING", "SETTLED", "APPEAL_FILED"]
  }
  else if (isJudgment) {
    allowedStatuses = ["ACTIVE_AWAITING_JUDGMENT", "JUDGMENT_WON", "JUDGMENT_LOST", "APPEAL_FILED"]
  }
  else if (isClosed) {
    allowedStatuses = ["CLOSED", "SETTLED", "JUDGMENT_WON", "JUDGMENT_LOST"]
  }

  let allowedStages: string[] = []

  if (isPending) {
    allowedStages = ["PENDING", "FILED"]
  }
  else if (isFiled) {
    allowedStages = ["FILED", "MENTION"]
  } 
  else if (isMention) {
    allowedStages = ["MENTION", "HEARING"]
  }
  else if (isHearing) {
    allowedStages = ["HEARING", "JUDGMENT"]
  }
  else if (isJudgment) {
    allowedStages = ["JUDGMENT", "CLOSED"]
  }
  else if (isClosed) {
    allowedStages = ["CLOSED", "REOPEN"]
  }

  const handleStatusUpdate = async (newStatus: string) => {
    setLoadingStatus(true)
    try {
      await onUpdateStatus(newStatus)
    } catch (error: any) {
      toast(error.message || "Failed to update status", "error")
    } finally {
      setLoadingStatus(false)
      setOpenStatusModal(false)
      onRefresh()
    }
  }

  const handleStageUpdate = async (newStage: string) => {
    setLoadingStatus(true)
    try {
      await onUpdateStage(newStage)
    } catch (error: any) {
      toast(error.message || "Failed to update stage", "error")
    } finally {
      setLoadingStatus(false)
      setOpenStageModal(false)
      onRefresh()
    }
  }

  const canManage =
  data.permissions?.canEditWorkflow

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
                <Scale
                  size={28}
                  className="text-[#546512]"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-1xl font-bold text-[#1f2937]">REF: {data.reference_number} {" • "} CNO: {data.case_number}</h1>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-wrap gap-3">
            <button
              className="h-11 px-5 rounded-xl border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2"
            >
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

      {/* EXECUTIVE META */}
      <div className="px-8 py-5 bg-[#fafbf7]">
        <div className={`grid grid-cols-1 md:grid-cols-2 ${canManage ? "xl:grid-cols-4 gap-5" : "xl:grid-cols-2 gap-5"}`}>

          {/* <MetaCard
            label="Assigned Officer"
            value={data.assignedTo?.full_name || "-"}
            icon={User2}
          /> */}

          {/* <MetaCard
            label="Region"
            value={data.region?.region_name}
            icon={Building2}
          /> */}

          {/* <MetaCard
            label="Court Station"
            value={data.station?.station_name}
            icon={Building2}
          /> */}

          <MetaCard
            label="Date Filed"
            value={new Date(data.createdAt).toLocaleDateString()}
            icon={CalendarClock}
          />

          {/* WORKFLOW */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#546512]/10 flex items-center justify-center">
                <Folder size={18} className="text-[#546512]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  <CaseTypeBadge type={data.case_type} />
                </p>
              </div>
            </div>
          </div>
          
          {canManage && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md hover:bg-[#546512]/10 transition cursor-pointer" onClick={() => setOpenStageModal(true)}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#546512]/10 flex items-center justify-center">
                <Gavel size={18} className="text-[#546512]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  <CaseStageBadge stage={data.case_stage} />
                </p>
              </div>
            </div>
          </div>
          )}

        {canManage && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md hover:bg-[#546512]/10 transition cursor-pointer" onClick={() => setOpenStatusModal(true)}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#546512]/10 flex items-center justify-center">
                <Activity size={18} className="text-[#546512]" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  <CaseStatusBadge status={data.status} />
                </p>
              </div>
            </div>
          </div>
        )}

          <StatusModal
            open={openStatusModal}
            onClose={() => setOpenStatusModal(false)}
            allowedStatuses={allowedStatuses}
            onConfirm={handleStatusUpdate}
            loading={loadingStatus}
            title="Update Case Status"
          />

          <StatusModal
            open={openStageModal}
            onClose={() => setOpenStageModal(false)}
            allowedStatuses={allowedStages}
            onConfirm={handleStageUpdate}
            loading={loadingStatus}
            title="Update Case Stage"
          />

        </div>
      </div>
    </div>
  )
}

function MetaCard({
  label,
  value,
  icon: Icon,
}: any) {

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#546512]/10 flex items-center justify-center">
          <Icon
            size={18}
            className="text-[#546512]"
          />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400">
            {label}
          </p>
          <p className="font-semibold text-[#1f2937] mt-1">
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  )
}