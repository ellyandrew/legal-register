"use client"

import { useEffect, useState } from "react"
import {
  Plus,
  Trash2,
  Pencil,
  Save,
  X,
  Loader2,
  Users,
  CheckCircle2,
} from "lucide-react"
import { useToast } from "@/components/ui/Toast"
import ConfirmModal from "../ui/ConfirmModal"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

type PartySide = "PLAINTIFF" | "DEFENDANT"

type Advocate = {
  advocate_id?: number
  name: string
  side: PartySide
  isNew?: boolean
}

type Props = {
  advocates: Advocate[]
  onAdd: (
    payload: {
      name: string
      side: PartySide
    }
  ) => Promise<void>

  onUpdate: (
    id: number,
    payload: {
      name: string
      side: PartySide
    }
  ) => Promise<void>

  onDelete: (id: number) => Promise<void>

  onRefresh: () => void
}

export default function CaseAdvocates({
  advocates,
  onAdd,
  onUpdate,
  onDelete,
  onRefresh,
}: Props) {
  const toast = useToast()
  const { can } = usePermissions()
  const [rows, setRows] = useState<Advocate[]>([])
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<
    number | "new" | null
  >(null)

  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  useEffect(() => {
    setRows(
      advocates.map((a) => ({
        ...a,
        isNew: false,
      }))
    )
  }, [advocates])

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        name: "",
        side: "PLAINTIFF",
        isNew: true,
      },
    ])
    setEditingId("new")
  }

  function updateRow(
    index: number,
    field: keyof Advocate,
    value: any
  ) {
    setRows((prev) =>
      prev.map((r, i) =>
        i === index
          ? { ...r, [field]: value }
          : r
      )
    )
  }

  function removeRow(index: number) {
    setRows((prev) =>
      prev.filter((_, i) => i !== index)
    )
  }

  async function saveRow(
    row: Advocate,
    index: number
  ) {
    if (!row.name.trim()) {

      toast("Advocate name is required", "error")

      return
    }
    setSaving(true)

    try {
      if (row.isNew) {
        await onAdd({
          name: row.name,
          side: row.side,
        })
      } else {
        await onUpdate(
          row.advocate_id!,
          {
            name: row.name,
            side: row.side,
          }
        )
      }

      setEditingId(null)
      onRefresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
      <div className="px-8 py-6 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
            <Users className="text-[#546512]" />
          </div>
          <div>
            <h2 className="text-xl font-bold">
              Case Advocates
            </h2>
            <p className="text-sm text-gray-500">
              Manage legal representatives, advocates for this case's plaintiffs and defendants
            </p>
          </div>
        </div>

        {can(PERMISSIONS.UPDATE_CASE) && (
          <button
            onClick={addRow}
            className="h-11 px-5 rounded-xl bg-[#546512] text-white flex items-center gap-2 cursor-pointer hover:bg-[#546512]/90 transition"
          >
            <Plus size={18} />
            Add
        </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="bg-gray-50 border-b border-gray-300">
            <tr className="text-left text-sm text-gray-600">
              <th className="px-6 py-4">#</th>
              <th className="px-6 py-4">
                Advocate Name
              </th>
              <th className="px-6 py-4">
                Side
              </th>
              <th className="px-6 py-4">
                Status
              </th>
              <th className="px-6 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>

            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-14 text-gray-400"
                >
                  No advocates added
                </td>
              </tr>
            )}

            {rows.map((row, index) => {
              const editing =
                editingId === row.advocate_id ||
                (row.isNew &&
                  editingId === "new")

              return (
                <tr
                  key={
                    row.advocate_id ??
                    `new-${index}`
                  }
                  className="hover:bg-gray-50 text-xs"
                >
                  <td className="px-6 py-5 font-medium">
                    {index + 1}
                  </td>

                  {/* NAME */}
                  <td className="px-6 py-5">
                    {editing ? (
                      <input
                        value={row.name}
                        placeholder="Advocate's name"
                        onChange={(e) =>
                          updateRow(
                            index,
                            "name",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512] border-gray-300"
                      />
                    ) : (
                      row.name
                    )}
                  </td>

                  {/* SIDE */}
                  <td className="px-6 py-5">
                    {editing ? (
                      <select
                        value={row.side}
                        onChange={(e) =>
                          updateRow(
                            index,
                            "side",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border px-4 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512] border-gray-300"
                      >
                        <option value="PLAINTIFF">
                          Plaintiff
                        </option>
                        <option value="DEFENDANT">
                          Defendant
                        </option>
                      </select>
                    ) : (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${row.side ===
                          "PLAINTIFF"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                          }`}
                      >
                        {row.side}
                      </span>
                    )}
                  </td>

                  {/* STATUS */}
                  <td className="px-6 py-5">
                    {row.isNew ? (
                      <span className="px-3 py-1 rounded-full bg-yellow-50 text-yellow-700 text-xs">
                        New
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-green-700 text-sm">
                        <CheckCircle2 size={16} />
                        Saved
                      </span>
                    )}
                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-5">
                    {can(PERMISSIONS.UPDATE_CASE) && (
                    <div className="flex justify-end gap-2 items-center">
                      {editing ? (
                        <>
                          {saving ? (
                            <Loader2 size={16} className="animate-spin text-[#546512]" />
                          ) : (
                            <Save
                              size={16}
                              onClick={() => saveRow(row, index)}
                              className="text-[#546512] cursor-pointer hover:text-green-900 hover:bg-green-100 rounded transition"
                            />
                          )}
                          <X
                            size={16}
                            onClick={() => setEditingId(null)}
                            className="text-gray-600 cursor-pointer hover:text-gray-900 hover:bg-gray-200 rounded transition"
                          />
                        </>
                      ) : (
                        <>
                          <Pencil
                            size={16}
                            onClick={() =>
                              setEditingId(row.advocate_id ?? index)
                            }
                            className="text-gray-600 cursor-pointer hover:text-gray-900 hover:bg-gray-200 rounded transition"
                          />
                          {row.advocate_id ? (
                            <Trash2
                              size={16}
                              onClick={() =>
                                setConfirmDelete(row.advocate_id!)
                              }
                              className="text-red-600 cursor-pointer hover:text-red-800 hover:bg-red-100 rounded transition"
                            />
                          ) : (
                            <X
                              size={16}
                              onClick={() => removeRow(index)}
                              className="text-red-500 cursor-pointer hover:text-red-700 hover:bg-red-100 rounded transition"
                            />
                          )}
                        </>
                      )}

                    </div>
                    )}
                  </td>
                </tr>
              )
            })}

          </tbody>
        </table>


        {/* Delete Advocate */}
        <ConfirmModal
          open={!!confirmDelete}
          onClose={() =>
            setConfirmDelete(null)
          }
          title="Delete Advocate"
          description="This advocate will be permanently deleted."
          loading={!!deletingId}
          variant="danger"
          onConfirm={async () => {
            if (!confirmDelete) return

            try {
              setDeletingId(confirmDelete)

              await onDelete(confirmDelete)

              setRows(prev =>
                prev.filter(p => p.advocate_id !== confirmDelete)
              )

              setConfirmDelete(null)
            } finally {
              setDeletingId(null)
            }
          }}
        />

      </div>
    </div>
  )
}