"use client"

import Link from "next/link"
import { useEffect, useState, useCallback } from "react"

import {
  Scale,
  Search,
  ClipboardX,
  RotateCcw,
  Eye,
  Pencil,
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  CalendarDays,
  Landmark,
  X
} from "lucide-react"

import { useToast } from "@/components/ui/Toast"
import { useRouter } from "next/navigation"

import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { useAuth } from "@/hooks/useAuth"

import LocationFilter from "@/components/forms/LocationFilter"

import CaseTypeBadge from "@/components/ui/CaseTypeBadge"
import CaseStageBadge from "@/components/ui/CaseStageBadge"
import CaseStatusBadge from "@/components/ui/CaseStatusBadge"
import { formatText } from "@/lib/helper/formatText"
import { formatDate } from "@/lib/helper/formatDate"

export default function LitigationRegisterPage() {

  const toast = useToast();
  const router = useRouter()
  const { can } = usePermissions()
  const { roles } = useAuth()

  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [cases, setCases] = useState<any[]>([])
  const [resetKey, setResetKey] = useState(0)

  const [filters, setFilters] = useState({
    search: "",
    caseType: "",
    status: "",
    courtLevel: "",
    region: "",
    station: "",
    fromDate: "",
    toDate: "",
    page: 1,
  })

  const fetchActiveCases = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        search: filters.search || "",
        caseType: filters.caseType || "",
        status: filters.status || "",
        courtLevel: filters.courtLevel || "",
        region_id: filters.region || "",
        station_id: filters.station || "",
        fromDate: filters.fromDate || "",
        toDate: filters.toDate || "",
        page: String(filters.page || 1),
        limit: "10",
      })

      const res = await fetch(`/api/cases/register/list?${params}`)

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
    filters.caseType,
    filters.status,
    filters.courtLevel,
    filters.region,
    filters.station,
    filters.fromDate,
    filters.toDate
  ])

  const handleLocationChange = useCallback((value: any) => {
    setFilters(prev => ({
      ...prev,
      region: value?.region_id ? String(value.region_id) : "",
      station: value?.station_id ? String(value.station_id) : ""
    }))
  }, [])

  const resetFilters = () => {

    setFilters({
      search: "",
      caseType: "",
      status: "",
      courtLevel: "",
      region: "",
      station: "",
      fromDate: "",
      toDate: "",
      page: 1,
    })

    setResetKey(prev => prev + 1)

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
              Litigation Register
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Master register for all litigation and wildlife damage claim matters
            </p>
          </div>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          <button
            className="bg-white border border-[#546512] text-[#546512] px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[#546512] hover:text-white transition cursor-pointer"
          >
            <Download size={18} />
            Export
          </button>

          <Link
            href="/dashboard"
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-100 transition"
          >
            <X size={18} />
            Close
          </Link>

        </div>

      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2">

          {/* SEARCH */}
          <div className="flex items-center border border-gray-300 rounded-xl px-3 bg-white focus-within:ring-2 focus-within:ring-[#546512]">

            <Search size={18} className="text-gray-400" />

            <input
              placeholder="Search case number, party..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  search: e.target.value,
                }))
              }
              className="w-full p-2.5 outline-none text-sm"
            />

          </div>

          {/* CASE TYPE */}
          <select
            value={filters.caseType}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                caseType: e.target.value,
              }))
            }
            className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          >
            <option value="">All Case Types</option>
            <option value="LITIGATION_CASE">Litigation Case</option>
            <option value="WILDLIFE_DAMAGE_CLAIM">Wildlife Damage Claim</option>
          </select>

          {/* STATUS */}
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value,
              }))
            }
            className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          >
            <option value="">All Status</option>
            <option value="SETTLED">Settled</option>
            <option value="CLOSED">Closed</option>
          </select>

          {/* COURT */}
          <select
            value={filters.courtLevel}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                courtLevel: e.target.value,
              }))
            }
            className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          >
            <option value="">All Courts</option>
            <option value="SMALL_CLAIMS_COURT">Small Claims Court</option>
            <option value="MAGISTRATES_COURT">Magistrates Court</option>
            <option value="HIGH_COURT">High Court</option>
            <option value="COURT_OF_APPEAL">Court of Appeal</option>
            <option value="SUPREME_COURT">Supreme Court</option>
            <option value="NATIONAL_ENVIRONMENTAL_TRIBUNAL">National Environmental Tribunal</option>
          </select>

          <div className="xl:col-span-2">
            <LocationFilter
              label=""
              resetKey={resetKey}
              onChange={handleLocationChange}
            />
          </div>

          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                fromDate: e.target.value,
              }))
            }
            className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          />
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                toDate: e.target.value,
              }))
            }
            className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          />

          <div className="flex gap-2">
            <button
              onClick={resetFilters}
              className="border border-gray-300 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
          </div>

        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">

          <div>
            <h2 className="font-semibold text-gray-800">
              Registered Cases
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Showing all registered litigation matters
            </p>
          </div>

          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-700">{total.toLocaleString()}</span>
          </div>

        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full">

            <thead className="bg-[#f8f8f3] border-b border-gray-200">

              <tr className="text-left text-xs uppercase tracking-wide text-gray-500">

                <th className="px-6 py-4 font-semibold">Reference</th>

                <th className="px-6 py-4 font-semibold">Case Details</th>

                <th className="px-6 py-4 font-semibold">Court</th>

                <th className="px-6 py-4 font-semibold">Assigned Officer</th>

                <th className="px-6 py-4 font-semibold">Status</th>

                <th className="px-6 py-4 font-semibold">Date Filed</th>

                <th className="px-6 py-4 font-semibold text-right">Actions</th>

              </tr>

            </thead>

            <tbody>

              {loading ? (

                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    {Array.from({ length: 9 }).map((__, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 rounded bg-gray-200 animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))

              ) : cases.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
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

                    <tr
                      key={item.case_id}
                      className="border-b border-gray-100 hover:bg-[#fafaf7] transition"
                    >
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
                            {item.primary_party}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded-lg">
                              {formatText(item.case_type)}
                            </span>
                            <span className="bg-gray-50 text-gray-700 border border-gray-200 px-2 py-1 rounded-lg">
                              {formatText(item.case_stage)}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 align-top">
                        <div className="flex items-start gap-2">
                          <Landmark size={16} className="text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {formatText(item.court_level)}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.court_station}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 align-top">
                        <div className="text-sm text-gray-700">
                          {item?.assignedTo?.full_name || "Not Assigned"}
                        </div>

                      </td>

                      
                      <td className="px-6 py-5 align-top">
                          <CaseStatusBadge status={item.status} />
                      </td>

                      
                      <td className="px-6 py-5 align-top">
                        <div className="flex items-start gap-2">
                          <CalendarDays size={16} className="text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm text-gray-700">
                              {formatDate(item.date_filed)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 align-top">
                        <div className="flex justify-end items-center gap-2">
                          {can(PERMISSIONS.VIEW_CASE) && (
                          <Link
                            href={`/register/cases/details/${item.case_id}`}
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition"
                          >
                            <MoreHorizontal size={16} />
                          </Link>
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

    </div>
  )
}