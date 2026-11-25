"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  GitBranch,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Tags,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react"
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

type Division = {
  division_id: number
  division_name: string
  court_type: string
  _count: { cases: number; case_codes: number }
}

export default function DivisionsPage() {
  const router = useRouter()
  const toast = useToast()
  const { can } = usePermissions()
  const [divisions, setDivisions] = useState<Division[]>([])
  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [filters, setFilters] = useState({
    search: "",
    court_type: "",
    page: 1,
  })
  const [searchInput, setSearchInput] = useState("")
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<number | null>(null)
  const [name, setName] = useState("")
  const [courtType, setCourtType] = useState("")
  const [saving, setSaving] = useState(false)
  const [divisionToDelete, setDivisionToDelete] = useState<Division | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchDivisions = useCallback(async () => {
    try {
      setLoading(true)
      const searchParams = new URLSearchParams({
        search: filters.search,
        court_type: filters.court_type,
        page: String(filters.page),
        limit: "10",
      })
      const response = await fetch(
        `/api/settings/divisions/list?${searchParams}`,
        { cache: "no-store" }
      )
      if (response.status === 401) {
        router.push("/login?session-expire=true")
        return
      }
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message || "Failed to load divisions")
      setDivisions(result.data ?? [])
      setMeta(result.pagination)
      if (result.data?.length === 0 && filters.page > 1) {
        setFilters((current) => ({ ...current, page: current.page - 1 }))
      }
    } catch (error) {
      console.error(error)
      toast("Failed to load divisions", "error")
    } finally {
      setLoading(false)
    }
  }, [filters, router, toast])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchDivisions()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchDivisions])

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((current) =>
        current.search === searchInput.trim()
          ? current
          : { ...current, search: searchInput.trim(), page: 1 }
      )
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  const startEdit = (division: Division) => {
    setEditing(division.division_id)
    setName(division.division_name)
    setCourtType(division.court_type)
  }

  const saveEdit = async () => {
    if (!editing || !name.trim() || !courtType) {
      toast("Division name and court type are required", "error")
      return
    }
    try {
      setSaving(true)
      const response = await fetch(`/api/settings/divisions/update/${editing}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division_name: name.trim(), court_type: courtType }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        toast(result.message || "Failed to update division", "error")
        return
      }
      toast(result.message || "Division updated", "success")
      setEditing(null)
      await fetchDivisions()
    } catch (error) {
      console.error(error)
      toast("Failed to update division", "error")
    } finally {
      setSaving(false)
    }
  }

  const deleteDivision = async () => {
    if (!divisionToDelete) return
    try {
      setDeleting(true)
      const response = await fetch(
        `/api/settings/divisions/delete/${divisionToDelete.division_id}`,
        { method: "DELETE" }
      )
      const result = await response.json()
      if (!response.ok || !result.success) {
        toast(result.message || "Failed to delete division", "error")
        return
      }
      toast(result.message || "Division deleted", "success")
      setDivisionToDelete(null)
      await fetchDivisions()
    } catch (error) {
      console.error(error)
      toast("Failed to delete division", "error")
    } finally {
      setDeleting(false)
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#546512]/10 p-3 text-[#546512]">
            <GitBranch size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Division Management</h1>
            <p className="mt-1 text-sm text-gray-500">Manage court divisions and their court levels</p>
          </div>
        </div>
        <div className="flex gap-3">
          {can(PERMISSIONS.CREATE_DIVISION) && (
            <Link
              href="/register/settings/divisions/add"
              className="flex items-center gap-2 rounded-xl bg-[#546512] px-4 py-2 text-white hover:opacity-90"
            >
              <Plus size={18} />
              Add Division
            </Link>
          )}
          <Link
            href="/register/settings/details"
            className="flex items-center gap-2 rounded-xl border px-4 py-2 text-gray-700 hover:bg-gray-100"
          >
            <X size={18} />
            Close
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
          <div
            className="flex items-center rounded-xl border border-gray-300 bg-white px-3 focus-within:ring-2 focus-within:ring-[#546512] xl:col-span-2"
          >
            <Search size={18} className="text-gray-400" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search division name..."
              className="w-full p-2.5 text-sm outline-none"
            />
          </div>
          <div className="relative">
            <select
              value={filters.court_type}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  court_type: event.target.value,
                  page: 1,
                }))
              }
              className="w-full appearance-none rounded-xl border border-gray-300 bg-white py-2.5 pl-3 pr-9 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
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
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center justify-center rounded-xl border border-gray-300 px-4 py-2.5 hover:bg-gray-100"
            aria-label="Reset filters"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white">
        <div className="border-b px-6 py-4">
          <h2 className="font-semibold text-gray-800">Court Divisions</h2>
          <p className="mt-1 text-sm text-gray-500">Divisions configured for each court level</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-[#f8f8f3] text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-6 py-4">Division</th>
                <th className="px-6 py-4">Court Level</th>
                <th className="px-6 py-4">Case Codes</th>
                <th className="px-6 py-4">Cases</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    Loading divisions…
                  </td>
                </tr>
              ) : divisions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    No divisions found
                  </td>
                </tr>
              ) : divisions.map((division) => (
                <tr
                  key={division.division_id}
                  className="border-b last:border-0"
                >
                  <td className="px-6 py-4">
                    {editing === division.division_id ? (
                      <input
                        className="w-full rounded-lg border px-3 py-2"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                      />
                    ) : (
                      <span className="font-medium text-gray-800">
                        {division.division_name}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editing === division.division_id ? (
                      <select
                        className="w-full rounded-lg border px-3 py-2"
                        value={courtType}
                        onChange={(event) => setCourtType(event.target.value)}
                      >
                        <option value="">Select court level</option>
                        {COURT_TYPES.map((type) => (
                          <option
                            key={type}
                            value={type}
                          >
                            {type}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm text-gray-700">
                        {division.court_type}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {division._count.case_codes}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {division._count.cases}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      {can(PERMISSIONS.VIEW_CASE_CODES) && (
                        <Link
                          href={`/register/settings/divisions/${division.division_id}/case-codes`}
                          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                        >
                          <Tags size={16} />
                          Case Codes
                        </Link>
                      )}
                      {editing === division.division_id ? (
                        <>
                          <button
                            type="button"
                            onClick={saveEdit}
                            disabled={saving}
                            className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                          >
                            <Save size={15} /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(null)}
                            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          {can(PERMISSIONS.UPDATE_DIVISION) && (
                            <button
                              type="button"
                              onClick={() => startEdit(division)}
                              title="Edit division"
                              className="rounded-lg border p-2 hover:bg-gray-50"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                          {can(PERMISSIONS.DELETE_DIVISION) && (
                            <button
                              type="button"
                              onClick={() => setDivisionToDelete(division)}
                              title="Delete division"
                              className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className="flex flex-col gap-4 border-t border-gray-200 bg-[#fafbf7] px-6 py-4 md:flex-row md:items-center md:justify-between"
      >
        <div className="text-sm text-gray-600">
          Showing <span className="font-semibold">{start}</span> to{" "}
          <span className="font-semibold">{end}</span> of{" "}
          <span className="font-semibold">{total}</span> divisions
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                page: current.page - 1,
              }))
            }
            className="flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 hover:border-[#546512] hover:text-[#546512] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <div className="px-4 text-sm font-medium text-gray-700">
            Page {page} of {meta.totalPages || 1}
          </div>
          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                page: current.page + 1,
              }))
            }
            className="flex h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 hover:border-[#546512] hover:text-[#546512] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <ConfirmModal
        open={!!divisionToDelete}
        onClose={() => { if (!deleting) setDivisionToDelete(null) }}
        onConfirm={deleteDivision}
        loading={deleting}
        variant="danger"
        title="Delete Division"
        description={
          `Delete ${divisionToDelete?.division_name ?? "this division"}? ` +
          "Divisions linked to case codes or cases cannot be deleted."
        }
        confirmText="Delete Division"
      />
    </div>
  )
}
