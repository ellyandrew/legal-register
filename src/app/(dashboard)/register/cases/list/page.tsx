"use client"

import { useEffect, useCallback, useState } from "react"
import Link from "next/link"
import {
  BriefcaseBusiness,
  Search,
  Filter,
  RotateCcw,
  Eye,
  Pencil,
  FileSpreadsheet,
  FileText,
  ChevronLeft,
  ChevronRight,
  Plus,
  Scale,
  ClipboardX, Gavel, Trash2
} from "lucide-react"
import { useToast } from "@/components/ui/Toast"
import { useRouter } from "next/navigation"

import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { useAuth } from "@/hooks/useAuth"

import LocationFilter from "@/components/forms/LocationFilter"
import ClusterSelect from "@/components/forms/ClusterSelect"
import DivisionCaseCodeFilter from "@/components/forms/DivisionCaseCodeFilter"

import CaseTypeBadge from "@/components/ui/CaseTypeBadge"
import CaseStageBadge from "@/components/ui/CaseStageBadge"
import CaseStatusBadge from "@/components/ui/CaseStatusBadge"

import Select from "@/components/forms/Select"
import ConfirmModal from "@/components/ui/ConfirmModal"

const COURT_TYPES = [
  "Supreme Court",
  "Court of Appeal",
  "High Court",
  "Employment and Labour Relations Court",
  "Environment and Land Court",
  "Magistrate Court",
  "Kadhi Court",
  "Tribunal",
  "Small Claims Court",
] as const

const formatText = (text: string) =>
  text?.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase())

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default function CasesPage() {
  const toast = useToast();
  const router = useRouter()
  const { can } = usePermissions()
  const { roles, user } = useAuth()

  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [cases, setCases] = useState<any[]>([])
  const [resetKey, setResetKey] = useState(0)
  const [draftToDelete, setDraftToDelete] = useState<any | null>(null)
  const [deletingDraft, setDeletingDraft] = useState(false)

  const [filters, setFilters] = useState({
    search: "",
    courtType: "",
    caseType: "",
    divisionId: "",
    caseCodeId: "",
    status: "",
    stage: "",
    region: "",
    station: "",
    page: 1,
  })

  const fetchActiveCases = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        search: filters.search || "",
        courtType: filters.courtType || "",
        caseType: filters.caseType || "",
        division_id: filters.divisionId || "",
        case_code_id: filters.caseCodeId || "",
        status: filters.status || "",
        stage: filters.stage || "",
        region_id: filters.region || "",
        station_id: filters.station || "",
        page: String(filters.page || 1),
        limit: "10",
      })

      const res = await fetch(`/api/cases/active?${params}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      setCases(data.data || [])

      setMeta(data.pagination)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveCases()
  }, [
    filters.page,
    filters.search,
    filters.courtType,
    filters.caseType,
    filters.divisionId,
    filters.caseCodeId,
    filters.status,
    filters.stage,
    filters.region,
    filters.station
  ])

  const handleLocationChange = useCallback((value: any) => {
    setFilters(prev => ({
      ...prev,
      region: value?.region_id ? String(value.region_id) : "",
      station: value?.station_id ? String(value.station_id) : ""
    }))
  }, [])

  const handleClusterChange = useCallback((value: any) => {
    setFilters(prev => ({
      ...prev,
      caseType: value?.cluster_id ? String(value.cluster_id) : ""
    }))
  }, [])

  const handleDivisionChange = useCallback((divisionId: number | null) => {
    setFilters((prev) => ({
      ...prev,
      divisionId: divisionId ? String(divisionId) : "",
      caseCodeId: "",
      page: 1,
    }))
  }, [])

  const handleCaseCodeChange = useCallback((caseCodeId: number | null) => {
    setFilters((prev) => ({
      ...prev,
      caseCodeId: caseCodeId ? String(caseCodeId) : "",
      page: 1,
    }))
  }, [])

  const resetFilters = () => {

    setFilters({
      search: "",
      courtType: "",
      caseType: "",
      divisionId: "",
      caseCodeId: "",
      status: "",
      stage: "",
      region: "",
      station: "",
      page: 1,
    })

    setResetKey(prev => prev + 1)

  }

  const deleteDraft = async () => {
    if (!draftToDelete) return
    setDeletingDraft(true)
    try {
      const response = await fetch(`/api/cases/create-case-draft/${draftToDelete.public_id}`, { method: "DELETE" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Could not delete draft case.")
      toast("Draft case deleted.", "success")
      setDraftToDelete(null)
      await fetchActiveCases()
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete draft case.", "error")
    } finally {
      setDeletingDraft(false)
    }
  }

  const page = meta.page ?? 1
  const limit = meta.limit ?? 10
  const total = meta.total ?? 0
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = total === 0 ? 0 : Math.min(page * limit, total)

  const isAdmin = roles.includes("SUPER_ADMIN") || roles.includes("HOD_LEGAL") || roles.includes("CASE_RECORDS_OFFICER") || roles.includes("CASE_WORKFLOW_OFFICER")

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-[#546512]/10 text-[#546512]">
            <Scale size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Active Cases
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Monitor, review and manage active cases across all stations and regions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">

          {can(PERMISSIONS.EXPORT_CASES) && (
            <>
              <button className="h-11 px-4 rounded-xl border border-[#546512] text-[#546512] bg-white hover:bg-[#546512] hover:text-white transition flex items-center gap-2 cursor-pointer">
                <FileSpreadsheet size={18} />
                Excel
              </button>

              <button className="h-11 px-4 rounded-xl border border-[#546512] text-[#546512] bg-white hover:bg-[#546512] hover:text-white transition flex items-center gap-2 cursor-pointer">
                <FileText size={18} />
                PDF
              </button>
            </>
          )}

          {can(PERMISSIONS.CREATE_CASE) && (
            <Link
              href="/register/cases/add"
              className="h-11 px-4 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2"
            >
              <Plus size={18} />
              New Case
            </Link>
          )}

        </div>

      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2">

          {/* SEARCH */}
          <div className="xl:col-span-2">
            <div className="flex items-center gap-2 border border-gray-300 rounded-xl px-3 h-11 focus-within:ring-2 focus-within:ring-[#546512] bg-white">
              <Search size={18} className="text-gray-500" />

              <input
                type="text"
                placeholder="Search reference or case number..."
                value={filters.search}
                onChange={(e) =>
                  setFilters(prev => ({
                    ...prev,
                    search: e.target.value,
                    page: 1,
                  }))
                }
                className="w-full outline-none text-sm"
              />
            </div>
          </div>

          {/* COURT TYPE */}
          <div>
            <Select
              icon={Gavel}
              label=""
              name="courtType"
              placeholder="- select court level -"
              value={filters.courtType}
              onChange={(e) =>
                setFilters(prev => ({
                  ...prev,
                  courtType: e.target.value,
                  divisionId: "",
                  caseCodeId: "",
                  page: 1,
                }))
              }
              options={COURT_TYPES.map((type) => ({
                label: type,
                value: type,
              }))}
            />
          </div>

          {/* STATUS */}
          <div>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters(prev => ({
                  ...prev,
                  status: e.target.value,
                  page: 1,
                }))
              }
              className="w-full h-11 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white"
            >
              <option value="">- all status -</option>
              <option value="DRAFT">Draft</option>
              <option value="PENDING">Pending</option>
              <option value="ACTIVE_PRE_TRIAL">Active Pre Trial</option>
              <option value="ACTIVE_HEARING">Active Hearing</option>
              <option value="JUDGMENT_WON">Judgment Won</option>
              <option value="JUDGMENT_LOST">Judgment Lost</option>
              <option value="APPEAL_FILED">Appeal Filed</option>
            </select>
          </div>

          {/* STAGE */}
          <div>
            <select
              value={filters.stage}
              onChange={(e) =>
                setFilters(prev => ({
                  ...prev,
                  stage: e.target.value,
                  page: 1,
                }))
              }
              className="w-full h-11 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white"
            >
              <option value="">All Stages</option>
              <option value="DRAFT">Draft</option>
              <option value="PENDING">Pending</option>
              <option value="EDIT">Editing</option>
              <option value="FILED">Filed</option>
              <option value="MENTION">Mention</option>
              <option value="HEARING">Hearing</option>
              <option value="JUDGMENT">Judgment</option>
            </select>
          </div>

          {/* Location */}
          {/* {isAdmin && ( */}
          <div className="xl:col-span-2">
            <LocationFilter
              label=""
              resetKey={resetKey}
              onChange={handleLocationChange}
            />
          </div>
          {/* )} */}

          {/* CASE TYPE */}
          <div>
            <ClusterSelect
              label=""
              resetKey={resetKey}
              onChange={handleClusterChange}
            />
          </div>

          {/* DIVISION AND CASE CODE */}
          <div className="xl:col-span-2">
            <DivisionCaseCodeFilter
              courtType={filters.courtType}
              divisionId={
                filters.divisionId ? Number(filters.divisionId) : null
              }
              caseCodeId={
                filters.caseCodeId ? Number(filters.caseCodeId) : null
              }
              onDivisionChange={handleDivisionChange}
              onCaseCodeChange={handleCaseCodeChange}
            />
          </div>

          <div>
            <button
              onClick={resetFilters}
              className="h-11 px-4 rounded-xl border border-gray-300 hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>

        </div>

      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="font-semibold text-gray-800">
              Active Cases
            </h2>
          </div>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-700">{total.toLocaleString()}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead className="bg-[#f7f8f3] border-b border-gray-200">
              <tr className="text-left text-xs text-[#546512]">
                <th className="px-6 py-4 font-semibold">Reference/CNO</th>
                <th className="px-6 py-4 font-semibold">Case Type</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Court</th>
                <th className="px-6 py-4 font-semibold">Stage</th>
                <th className="px-6 py-4 font-semibold">Region</th>
                <th className="px-6 py-4 font-semibold">Date Filed</th>
                <th className="px-6 py-4 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>

              {loading ? (

                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 rounded bg-gray-200 animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))

              ) : cases.length === 0 ? (

                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <ClipboardX size={42} />
                      <p className="text-sm">
                        No cases found
                      </p>
                    </div>
                  </td>
                </tr>

              ) : (

                cases.map((item) => (

                  <tr key={item.case_id} className="border-b border-gray-100 hover:bg-[#fafbf7] transition ">
                    <td className="px-6 py-5 align-top">
                      <div className="space-y-1">
                        <p className="font-semibold text-[#546512] text-sm">
                          {item.reference_number}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.case_number}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5 align-top">
                      <div className="space-y-2 max-w-[320px]">
                        <p className="font-medium text-gray-800 text-sm leading-5">
                          {formatText(item.cluster?.name)}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <CaseStatusBadge status={item.status} />
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatText(item?.courts?.court_type)}
                    </td>

                    <td className="px-6 py-4 ">
                      <CaseStageBadge stage={item.case_stage} />
                    </td>

                    <td className="px-6 py-5 align-top">
                      <div className="space-y-2 max-w-[320px]">
                        <p className="font-medium text-gray-800 text-sm leading-5">
                          {item.region?.region_name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {item.station?.station_name}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(item.date_filed)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {can(PERMISSIONS.VIEW_CASE) && (
                          <Link
                            href={
                              item.status === "DRAFT"
                                ? `/register/cases/${item.public_id}/register?step=2` : `/register/cases/details/${item.public_id}`
                            }
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center text-gray-600 hover:border-[#546512] hover:bg-[#546512] hover:text-white transition"
                          >
                            {item.status === "DRAFT" ? <Pencil size={16} /> : <Scale size={16} />}
                          </Link>
                        )}
                        {item.status === "DRAFT" &&
                          item.created_by_id?.toString() === user?.id &&
                          can(PERMISSIONS.CREATE_CASE) && (
                            <button
                              type="button"
                              onClick={() => setDraftToDelete(item)}
                              aria-label={`Delete draft ${item.reference_number}`}
                              className="w-9 h-9 rounded-lg border border-red-200 flex items-center justify-center text-red-600 hover:bg-red-50 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

        {/* FOOTER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-6 py-4 border-t border-gray-200 bg-[#fafbf7]">

          <div className="text-sm text-gray-600">
            Showing{" "}
            <span className="font-semibold">
              {start}
            </span>
            {" "}to{" "}
            <span className="font-semibold">
              {end}
            </span>
            {" "}of{" "}
            <span className="font-semibold">
              {total}
            </span>
            {" "}cases
          </div>

          <div className="flex items-center gap-2">

            <button
              disabled={meta.page === 1}
              onClick={() =>
                setFilters(prev => ({
                  ...prev,
                  page: prev.page - 1,
                }))
              }
              className="h-10 px-4 rounded-lg border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ChevronLeft size={16} />
              Prev
            </button>

            <div className="px-4 text-sm font-medium text-gray-700">
              Page {meta.page} of {meta.totalPages || 1}
            </div>

            <button
              disabled={meta.page >= meta.totalPages}
              onClick={() =>
                setFilters(prev => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="h-10 px-4 rounded-lg border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      </div>

      <ConfirmModal
        open={!!draftToDelete}
        onClose={() => { if (!deletingDraft) setDraftToDelete(null) }}
        onConfirm={() => void deleteDraft()}
        loading={deletingDraft}
        variant="danger"
        title="Delete draft case?"
        description={`Delete draft ${draftToDelete?.reference_number ?? ""}? Its saved draft information and uploaded attachments will also be removed. This action cannot be undone.`}
        confirmText="Delete draft"
      />
    </div>
  )
}
