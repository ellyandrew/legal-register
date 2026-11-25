"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Plus, Save, Tags, Trash2, X } from "lucide-react"
import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { useToast } from "@/components/ui/Toast"
import ConfirmModal from "@/components/ui/ConfirmModal"

type Division = {
  division_id: number
  division_name: string
  court_type: string
}

type CaseCode = {
  case_code_id: number
  case_code: string
  description: string | null
  _count: { cases: number }
}

export default function DivisionCaseCodesPage() {
  const params = useParams<{ id: string }>()
  const divisionId = Number(params.id)
  const router = useRouter()
  const toast = useToast()
  const { can } = usePermissions()
  const [division, setDivision] = useState<Division | null>(null)
  const [divisions, setDivisions] = useState<Division[]>([])
  const [caseCodes, setCaseCodes] = useState<CaseCode[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingCode, setEditingCode] = useState("")
  const [editingDescription, setEditingDescription] = useState("")
  const [newCode, setNewCode] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [caseCodeToDelete, setCaseCodeToDelete] = useState<CaseCode | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadData = useCallback(async () => {
    if (!Number.isInteger(divisionId) || divisionId < 1) {
      toast("Invalid division", "error")
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const [divisionResponse, codeResponse] = await Promise.all([
        fetch("/api/settings/divisions/list?limit=100", {
          cache: "no-store",
        }),
        fetch(
          `/api/settings/case-codes/list?division_id=${divisionId}`,
          { cache: "no-store" }
        ),
      ])

      if (divisionResponse.status === 401 || codeResponse.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const [divisionResult, codeResult] = await Promise.all([
        divisionResponse.json(),
        codeResponse.json(),
      ])
      if (!divisionResponse.ok || !divisionResult.success) {
        throw new Error(divisionResult.message || "Failed to load division")
      }
      if (!codeResponse.ok || !codeResult.success) {
        throw new Error(codeResult.message || "Failed to load case codes")
      }

      const selectedDivision = divisionResult.data.find(
        (item: Division) => item.division_id === divisionId
      )
      setDivisions(divisionResult.data ?? [])
      setDivision(selectedDivision ?? null)
      setCaseCodes(codeResult.data ?? [])
    } catch (error) {
      console.error(error)
      toast("Failed to load division case codes", "error")
    } finally {
      setLoading(false)
    }
  }, [divisionId, router, toast])

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadData])

  const addCaseCode = async () => {
    if (!newCode.trim()) {
      toast("Case code is required", "error")
      return
    }
    try {
      setSaving(true)
      const response = await fetch("/api/settings/case-codes/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          division_id: divisionId,
          case_code: newCode.trim(),
          description: newDescription.trim() || null,
        }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        toast(result.message || "Failed to create case code", "error")
        return
      }
      toast(result.message || "Case code created", "success")
      setNewCode("")
      setNewDescription("")
      await loadData()
    } catch (error) {
      console.error(error)
      toast("Failed to create case code", "error")
    } finally {
      setSaving(false)
    }
  }

  const beginEdit = (item: CaseCode) => {
    setEditingId(item.case_code_id)
    setEditingCode(item.case_code)
    setEditingDescription(item.description ?? "")
  }

  const updateCaseCode = async () => {
    if (!editingId || !editingCode.trim()) {
      toast("Case code is required", "error")
      return
    }
    try {
      setSaving(true)
      const response = await fetch(
        `/api/settings/case-codes/update/${editingId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            case_code: editingCode.trim(),
            description: editingDescription.trim() || null,
          }),
        }
      )
      const result = await response.json()
      if (!response.ok || !result.success) {
        toast(result.message || "Failed to update case code", "error")
        return
      }
      toast(result.message || "Case code updated", "success")
      setEditingId(null)
      await loadData()
    } catch (error) {
      console.error(error)
      toast("Failed to update case code", "error")
    } finally {
      setSaving(false)
    }
  }

  const deleteCaseCode = async () => {
    if (!caseCodeToDelete) return
    try {
      setDeleting(true)
      const response = await fetch(
        `/api/settings/case-codes/delete/${caseCodeToDelete.case_code_id}`,
        { method: "DELETE" }
      )
      const result = await response.json()
      if (!response.ok || !result.success) {
        toast(result.message || "Failed to delete case code", "error")
        return
      }
      toast(result.message || "Case code deleted", "success")
      setCaseCodeToDelete(null)
      await loadData()
    } catch (error) {
      console.error(error)
      toast("Failed to delete case code", "error")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#546512]/10 p-3 text-[#546512]">
            <Tags size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Case Code Management</h1>
            <p className="mt-1 text-sm text-gray-500">
              {division
                ? `${division.division_name} · ${division.court_type}`
                : "Manage case codes for this division"}
            </p>
          </div>
        </div>
        <Link
          href="/register/settings/divisions/list"
          className="flex items-center gap-2 rounded-xl border px-4 py-2 text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft size={18} />
          Back to divisions
        </Link>
      </div>

      <div className="max-w-md">
        <label
          htmlFor="division-filter"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Filter by Division
        </label>
        <select
          id="division-filter"
          value={String(divisionId)}
          onChange={(event) => {
            router.push(
              `/register/settings/divisions/${event.target.value}/case-codes`
            )
          }}
          className="w-full rounded-xl border bg-white px-4 py-3 text-sm"
        >
          {divisions.map((item) => (
            <option
              key={item.division_id}
              value={item.division_id}
            >
              {item.division_name} · {item.court_type}
            </option>
          ))}
        </select>
      </div>

      {can(PERMISSIONS.CREATE_CASE_CODE) && (
        <section className="space-y-4 rounded-2xl border bg-white p-6">
          <div>
            <h2 className="font-semibold text-gray-800">Add Case Code</h2>
            <p className="mt-1 text-sm text-gray-500">
              Codes can be reused in other divisions.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-[1fr_2fr_auto]">
            <input
              value={newCode}
              onChange={(event) => setNewCode(event.target.value)}
              placeholder="Case code"
              aria-label="Case code"
              className="rounded-xl border px-4 py-3 text-sm"
            />
            <input
              value={newDescription}
              onChange={(event) => setNewDescription(event.target.value)}
              placeholder="Description (optional)"
              aria-label="Description (optional)"
              className="rounded-xl border px-4 py-3 text-sm"
            />
            <button
              type="button"
              onClick={addCaseCode}
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#546512] px-5 py-3 text-white hover:bg-[#43500e] disabled:opacity-50"
            >
              <Plus size={18} />
              Add
            </button>
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border bg-white">
        <div className="border-b px-6 py-4">
          <h2 className="font-semibold text-gray-800">Division Case Codes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-[#f8f8f3] text-left text-xs uppercase text-gray-500">
              <tr>
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Cases</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    Loading case codes…
                  </td>
                </tr>
              ) : caseCodes.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    No case codes configured for this division
                  </td>
                </tr>
              ) : caseCodes.map((item) => (
                <tr
                  key={item.case_code_id}
                  className="border-b last:border-0"
                >
                  <td className="px-6 py-4">
                    {editingId === item.case_code_id ? (
                      <input
                        value={editingCode}
                        onChange={(event) => setEditingCode(event.target.value)}
                        className="w-full rounded-lg border px-3 py-2"
                        aria-label="Case code"
                      />
                    ) : (
                      <span className="font-medium text-gray-800">{item.case_code}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingId === item.case_code_id ? (
                      <input
                        value={editingDescription}
                        onChange={(event) => setEditingDescription(event.target.value)}
                        className="w-full rounded-lg border px-3 py-2"
                        aria-label="Description"
                      />
                    ) : (
                      <span className="text-sm text-gray-700">
                        {item.description || "—"}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {item._count.cases}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      {editingId === item.case_code_id ? (
                        <>
                          <button
                            type="button"
                            onClick={updateCaseCode}
                            disabled={saving}
                            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                          >
                            <Save size={15} />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          {can(PERMISSIONS.UPDATE_CASE_CODE) && (
                            <button
                              type="button"
                              onClick={() => beginEdit(item)}
                              className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                            >
                              Edit
                            </button>
                          )}
                          {can(PERMISSIONS.DELETE_CASE_CODE) && (
                            <button
                              type="button"
                              onClick={() => setCaseCodeToDelete(item)}
                              title="Delete case code"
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
      </section>

      <ConfirmModal
        open={!!caseCodeToDelete}
        onClose={() => {
          if (!deleting) setCaseCodeToDelete(null)
        }}
        onConfirm={deleteCaseCode}
        loading={deleting}
        variant="danger"
        title="Delete Case Code"
        description={
          `Delete ${caseCodeToDelete?.case_code ?? "this code"}? ` +
          "Codes linked to cases cannot be deleted."
        }
        confirmText="Delete Case Code"
      />
    </div>
  )
}
