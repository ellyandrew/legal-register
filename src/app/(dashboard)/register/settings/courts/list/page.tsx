"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import {
  Landmark,
  Search,
  RotateCcw,
  Plus,
  Download,
  X,
  MapPin,
  Gavel,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Trash2,
  Pencil,
  Save,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"
import { useToast } from "@/components/ui/Toast"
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
]

const getCourtTypeBadge = (type: string) => {
  switch (type) {
    case "Supreme Court":
      return "bg-purple-100 text-purple-700 border-purple-200"

    case "Court of Appeal":
      return "bg-indigo-100 text-indigo-700 border-indigo-200"

    case "High Court":
      return "bg-blue-100 text-blue-700 border-blue-200"

    case "Employment and Labour Relations Court":
      return "bg-orange-100 text-orange-700 border-orange-200"

    case "Environment and Land Court":
      return "bg-green-100 text-green-700 border-green-200"

    case "Magistrate Court":
      return "bg-yellow-100 text-yellow-700 border-yellow-200"

    case "Kadhi Court":
      return "bg-teal-100 text-teal-700 border-teal-200"

    case "Tribunal":
      return "bg-pink-100 text-pink-700 border-pink-200"

    case "Small Claims Court":
      return "bg-cyan-100 text-cyan-700 border-cyan-200"

    default:
      return "bg-gray-100 text-gray-700 border-gray-200"
  }
}

export default function CourtsPage() {
  const router = useRouter()
  const { can } = usePermissions()
  const toast = useToast()

  // court selected for deletion (opens the confirm modal)
  const [courtToDelete, setCourtToDelete] = useState<any | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editingCourtId, setEditingCourtId] = useState<number | null>(null)
  const [editingCourtName, setEditingCourtName] = useState("")
  const [editingCourtType, setEditingCourtType] = useState("")
  const [editingLocation, setEditingLocation] = useState("")
  const [updatingCourt, setUpdatingCourt] = useState(false)

  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [courts, setCourts] = useState<any[]>([])

  // typed value, applied to filters after a short pause
  const [searchInput, setSearchInput] = useState("")

  const [filters, setFilters] = useState({
    search: "",
    court_type: "",
    page: 1,
  })

  const fetchCourts = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        search: filters.search || "",
        court_type: filters.court_type || "",
        page: String(filters.page || 1),
        limit: "10",
      })

      const res = await fetch(`/api/settings/courts/list?${params}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      setCourts(data.data || [])

      setMeta(data.pagination)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCourts()
  }, [
    filters.page,
    filters.search,
    filters.court_type,
  ])

  // debounce the search box so we don't fetch on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev =>
        prev.search === searchInput.trim()
          ? prev
          : { ...prev, search: searchInput.trim(), page: 1 }
      )
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  const handleDeleteCourt = async () => {

    if (!courtToDelete) return

    try {

      setDeleting(true)

      const res = await fetch(
        `/api/settings/courts/delete/${courtToDelete.court_id}`,
        { method: "DELETE" }
      )

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to delete court", "error")
        return
      }

      toast(
        data.message || "Court deleted successfully",
        "success"
      )

      if (courts.length === 1 && filters.page > 1) {
        setFilters(prev => ({
          ...prev,
          page: prev.page - 1,
        }))
      } else {
        fetchCourts()
      }

    } catch (error) {

      console.error(error)

      toast("Failed to delete court", "error")

    } finally {

      setDeleting(false)
      setCourtToDelete(null)
    }
  }

  const startEditCourt = (court: any) => {
    setEditingCourtId(court.court_id)
    setEditingCourtName(court.court_name)
    setEditingCourtType(court.court_type)
    setEditingLocation(court.location ?? "")
  }

  const handleUpdateCourt = async () => {
    if (!editingCourtId || !editingCourtName.trim() || !editingCourtType) {
      toast("Court name and court type are required", "error")
      return
    }

    try {
      setUpdatingCourt(true)
      const res = await fetch(`/api/settings/courts/update/${editingCourtId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          court_name: editingCourtName.trim(),
          court_type: editingCourtType,
          location: editingLocation.trim() || null,
        }),
      })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()
      if (!res.ok || !data.success) {
        toast(data.message || "Failed to update court", "error")
        return
      }

      toast(data.message || "Court updated successfully", "success")
      setEditingCourtId(null)
      await fetchCourts()
    } catch (error) {
      console.error(error)
      toast("Failed to update court", "error")
    } finally {
      setUpdatingCourt(false)
    }
  }

  const resetFilters = () => {
    setSearchInput("")
    setFilters({
      search: "",
      court_type: "",
      page: 1,
    })
  }

  const page = meta.page ?? 1
  const limit = meta.limit ?? 10
  const total = meta.total ?? 0
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = total === 0 ? 0 : Math.min(page * limit, total)

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-[#546512]/10 text-[#546512]">
            <Landmark size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Court Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage courts and tribunals where cases are filed and heard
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

          {can(PERMISSIONS.CREATE_COURT) && (
            <Link
              href="/register/settings/courts/add"
              className="bg-[#546512] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:opacity-90 transition"
            >
              <Plus size={18} />
              Add Court
            </Link>
          )}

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

          {/* SEARCH BY NAME */}
          <div className="xl:col-span-2 flex items-center border border-gray-300 rounded-xl px-3 bg-white focus-within:ring-2 focus-within:ring-[#546512]">
            <Search size={18} className="text-gray-400" />
            <input
              placeholder="Search court name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full p-2.5 outline-none text-sm"
            />
          </div>

          {/* COURT TYPE */}
          <div className="relative">
            <select
              value={filters.court_type}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  court_type: e.target.value,
                  page: 1,
                }))
              }
              className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
            >
              <option value="">All Court Types</option>
              {COURT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* ACTIONS */}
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
              Courts & Tribunals
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              All registered courts and their locations
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-700">{total.toLocaleString()}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#f8f8f3] border-b border-gray-200">
              <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4 font-semibold">
                  Court
                </th>
                <th className="px-6 py-4 font-semibold">
                  Type
                </th>
                <th className="px-6 py-4 font-semibold">
                  Location
                </th>
                <th className="px-6 py-4 font-semibold">
                  Cases
                </th>
                <th className="px-6 py-4 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>

              {loading ? (

                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    {Array.from({ length: 5 }).map((__, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 rounded bg-gray-200 animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))

              ) : courts.length === 0 ? (

                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <Landmark size={42} />
                      <p className="text-sm">
                        No courts found
                      </p>
                    </div>
                  </td>
                </tr>

              ) : (

                courts.map((court) => (

                  <tr
                    key={court.court_id}
                    className="border-b border-gray-100 hover:bg-[#fafaf7] transition"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-[#546512]/10 text-[#546512] flex items-center justify-center">
                          <Landmark size={20} />
                        </div>

                        {editingCourtId === court.court_id ? (
                          <input
                            value={editingCourtName}
                            onChange={(event) => setEditingCourtName(event.target.value)}
                            aria-label="Court name"
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                          />
                        ) : (
                          <p className="font-medium text-gray-800 text-sm">
                            {court.court_name}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      {editingCourtId === court.court_id ? (
                        <select
                          value={editingCourtType}
                          onChange={(event) => setEditingCourtType(event.target.value)}
                          aria-label="Court type"
                          className="w-full rounded-lg border px-3 py-2 text-sm"
                        >
                          {COURT_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border font-semibold text-xs ${getCourtTypeBadge(court.court_type)}`}
                        >
                          <Gavel size={14} />
                          {court.court_type}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      {editingCourtId === court.court_id ? (
                        <input
                          value={editingLocation}
                          onChange={(event) => setEditingLocation(event.target.value)}
                          aria-label="Court location"
                          className="w-full rounded-lg border px-3 py-2 text-sm"
                        />
                      ) : court.location ? (
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-gray-400" />
                          <p className="text-sm font-medium text-gray-700">
                            {court.location}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs italic text-gray-400">
                          Not specified
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <FolderOpen size={16} className="text-gray-400" />
                        {(court._count?.cases ?? 0).toLocaleString()}
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-5">
                      <div className="flex justify-end items-center gap-2">
                        {editingCourtId === court.court_id ? (
                          <>
                            <button
                              type="button"
                              onClick={handleUpdateCourt}
                              disabled={updatingCourt}
                              title="Save court"
                              className="flex h-9 items-center gap-2 rounded-lg border px-3 text-sm hover:bg-gray-50 disabled:opacity-50"
                            >
                              <Save size={16} />
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCourtId(null)}
                              title="Cancel edit"
                              className="h-9 rounded-lg border px-3 text-sm hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          can(PERMISSIONS.UPDATE_COURT) && (
                            <button
                              type="button"
                              onClick={() => startEditCourt(court)}
                              title="Edit court"
                              className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition cursor-pointer"
                            >
                              <Pencil size={16} />
                            </button>
                          )
                        )}
                        {can(PERMISSIONS.DELETE_COURT) && (
                          <button
                            onClick={() => setCourtToDelete(court)}
                            title="Delete court"
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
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
            {" "}courts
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

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        open={!!courtToDelete}
        onClose={() => {
          if (!deleting) setCourtToDelete(null)
        }}
        onConfirm={handleDeleteCourt}
        loading={deleting}
        variant="danger"
        title="Delete Court"
        description={`Are you sure you want to delete ${courtToDelete?.court_name ?? "this court"}${
          courtToDelete?.location ? ` (${courtToDelete.location})` : ""
        }? This action cannot be undone.`}
        confirmText="Delete Court"
      />

    </div>
  )
}
