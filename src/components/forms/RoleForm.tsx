"use client"

import { useState } from "react"
import { useToast } from "@/components/ui/Toast"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

export default function RoleForm({ onSuccess }: any) {
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const { can } = usePermissions()
  const canCreate = can(PERMISSIONS.CREATE_ROLE)

  const handleSubmit = async () => {
    
    if (!canCreate) {
      toast("You don't have permission to create roles", "error")
      return
    }

    if (!name.trim()) {
      toast("Role name is required", "error")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/settings/roles/create", {
        method: "POST",
        body: JSON.stringify({ name }),
      })

      if (res.ok) {
        toast("Role created", "success")
        setName("")
        onSuccess()
      } else {
        toast("Failed to create role", "error")
      }
    } catch (err) {
      toast("Error creating role", "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border rounded-xl p-5 space-y-4">
      <h2 className="font-semibold text-gray-700">Create Role</h2>

      <input
        className="w-full border rounded-md p-2"
        placeholder="Role name (e.g ADMIN)"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={loading || !canCreate}
        className={`px-4 py-2 rounded w-full transition-colors ${
          loading || !canCreate
            ? "bg-gray-400 text-white cursor-not-allowed"
            : "bg-[#546512] text-white cursor-pointer hover:bg-[#4a580f]"
        }`}
      >
        {loading ? "Creating..." : "Create Role"}
      </button>

    </div>
  )
}