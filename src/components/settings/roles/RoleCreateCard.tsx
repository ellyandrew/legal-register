"use client"

import { useState } from "react"
import { Plus, ShieldPlus } from "lucide-react"

import { useToast } from "@/components/ui/Toast"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

import CollapsibleCard from "@/components/ui/CollapsibleCard"

export default function RoleCreateCard({ onSuccess }: any) {

  const toast = useToast()

  const { can } = usePermissions()

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  const [loading, setLoading] = useState(false)

  const canCreate = can(PERMISSIONS.CREATE_ROLE)

  const handleSubmit = async () => {

    if (!canCreate) {
      toast("Permission denied", "error")
      return
    }

    if (!name.trim()) {
      toast("Role name required", "error")
      return
    }

    try {

      setLoading(true)

      const res = await fetch("/api/settings/roles/create", {
        method: "POST",
        body: JSON.stringify({
          name,
          description
        })
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error)

      toast("Role created successfully", "success")

      setName("")
      setDescription("")

      onSuccess()

    } catch (error: any) {
      toast(error.message, "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <CollapsibleCard
      title="Create Role"
      icon={<ShieldPlus size={18} className="text-[#546512]" />}
      defaultOpen={false}
    >
    <div className="bg-white rounded-2xl p-2">

      <div className="space-y-4">

        <div>
          <label className="text-sm font-medium text-gray-700">
            Role Name
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value.toUpperCase())}
            placeholder="e.g LEGAL_MANAGER"
            className="w-full mt-1 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#546512]"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">
            Description
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe role responsibilities"
            rows={4}
            className="w-full mt-1 border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#546512]"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !canCreate}
          className="w-full bg-[#546512] hover:bg-[#435009] text-white py-3 rounded-xl transition flex cursor-pointer items-center justify-center gap-2 disabled:bg-gray-400"
        >
          <Plus size={18} />

          {loading ? "Creating..." : "Create Role"}
        </button>

      </div>

    </div>
    </CollapsibleCard>
  )
}