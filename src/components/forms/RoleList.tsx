"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { useToast } from "@/components/ui/Toast"
import ConfirmModal from "../ui/ConfirmModal"
import RoleSkeleton from "../ui/RoleSkeleton"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"
import { ROLE_UI_MAP } from "@/lib/helper/role-ui"

type Props = {
  roles: any[]
  loading: boolean
  selectedRole: any
  onSelect: (role: any) => void
  onRefresh: () => void
}

export default function RoleList({
  roles,
  loading,
  selectedRole,
  onSelect,
  onRefresh,
}: Props) {

  const toast = useToast()

  const { can } = usePermissions()
  const canAssign = can(PERMISSIONS.ASSIGN_PERMISSION)

  const [deleteRole, setDeleteRole] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)

//   open modal to confirm deletion
  const handleDeleteClick = (role: any) => { 
    if (role.name === "ADMIN" || role.name === "OPERATOR" || role.name === "SPADMIN" || role.name === "STAFF") {
      toast("This role is protected and cannot be deleted", "error")
      return
    }
    setDeleteRole(role)
  }

//   Confirm deletion
  const confirmDelete = async () => {

    if (!deleteRole) return

    setDeleting(true)

    try {
      const res = await fetch(`/api/settings/roles/delete/${deleteRole.role_id}`, {
        method: "DELETE"
      })

      const data = await res.json()

      if (res.ok) {
        toast("Role deleted successfully", "success")
        onRefresh()
        setDeleteRole(null)
      } else {
        toast(data.error || "Failed to delete role", "error")
      }
    } catch (err) {
      console.error(err)
      toast("Error deleting role", "error")
    } finally {
      setDeleting(false)
    }
}

// Loading state
    if (loading) {
        return <RoleSkeleton />
    }

// Empty state
    if (!roles.length) {
    return (
      <p className="text-sm text-gray-500">
        No roles found
      </p>
    )
  }

  return (
    <>
    <div className="bg-white border rounded-xl p-5 space-y-4">
      <h2 className="font-semibold text-gray-700">Roles</h2>

      <div className="space-y-2">
        {roles.map((role: any) => {
          const roleUI = ROLE_UI_MAP[role.name]
          const Icon = roleUI?.icon

          return (
            <div
              key={role.role_id}
              className={`flex justify-between items-center p-3 rounded-md border ${
                selectedRole?.role_id === role.role_id
                  ? "bg-[#f7f9ee] border-[#546512]"
                  : ""
              }`}
            >
              <span
                onClick={() => {
                  if (!canAssign) {
                    toast("You do not have permission to assign permissions", "error")
                    return
                  }
                  onSelect(role)
                }}
                className={`flex items-center gap-1 text-sm px-2 py-1 rounded-full transition ${
                  canAssign
                    ? `cursor-pointer hover:text-white hover:bg-[#546512] ${roleUI?.color}`
                    : "cursor-not-allowed bg-gray-200 text-gray-400"
                }`}
              >
                {Icon && <Icon size={14} />}
                {roleUI?.label || role.name}
              </span>
              
              {can(PERMISSIONS.DELETE_ROLE) && (
                <button
                  onClick={() => handleDeleteClick(role)}
                  className="text-red-500 cursor-pointer hover:bg-red-100 p-1 rounded-md transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>

    {/* CONFIRM MODAL */}
      <ConfirmModal
        open={!!deleteRole}
        onClose={() => setDeleteRole(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete Role"
        description={`Are you sure you want to delete "${deleteRole?.name}"? This action cannot be undone.`}
      />
    </>
  )
}