"use client"

import { Trash2, CheckCircle2 } from "lucide-react"

import { useToast } from "@/components/ui/Toast"
import ConfirmModal from "@/components/ui/ConfirmModal"

import { useState } from "react"

import { formatText } from "@/lib/helper/formatText"
import { getRoleUI } from "@/lib/helper/role-ui"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

const PROTECTED_ROLES = [
    "SYSTEM_ADMIN",
    "HOD_LEGAL",
    "REGIONAL_LEGAL_OFFICER",
    "LEGAL_OFFICER",
    "LEGAL_CLERK"
]

export default function RoleDirectory({
    roles,
    selectedRole,
    onSelect,
    onRefresh
}: any) {

    const toast = useToast()

    const { can } = usePermissions()

    const [deleteRole, setDeleteRole] = useState<any>(null)
    const [loading, setLoading] = useState(false)

    const confirmDelete = async () => {

        try {

            setLoading(true)

            const res = await fetch(`/api/settings/roles/delete/${deleteRole.role_id}`, {
                method: "DELETE"
            })

            const data = await res.json()

            if (!res.ok) throw new Error(data.error)

            toast("Role deleted", "success")

            setDeleteRole(null)

            onRefresh()

        } catch (error: any) {
            toast(error.message, "error")
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="bg-white border rounded-2xl overflow-hidden">

                <div className="px-5 py-4 border-b">
                    <h2 className="font-semibold text-gray-900">
                        Role Directory
                    </h2>
                </div>

                <div className="max-h-[650px] overflow-y-auto">

                    {roles.map((role: any) => {

                        const active = selectedRole?.role_id === role.role_id
                        const roleUI = getRoleUI(role.name)
                        const Icon = roleUI.icon

                        return (
                            <div
                                key={role.role_id}
                                className={`px-5 py-4 border-b transition cursor-pointer ${active
                                    ? "bg-[#546512]/5 border-l-4 border-l-[#546512]"
                                    : "hover:bg-gray-50"
                                    }`}
                                onClick={() => onSelect(role)}
                            >

                                <div className="flex items-start justify-between text-xs">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`inline-flex font-semibold items-center gap-2 px-3 py-1 rounded-full font-medium ${roleUI.color}`}
                                            >
                                                <Icon size={14} />
                                                {roleUI.label}
                                            </span>

                                            {PROTECTED_ROLES.includes(role.name) && (
                                                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                                    Protected
                                                </span>
                                            )}

                                        </div>

                                        <p className="text-xs italic text-gray-500 mt-1">
                                            {role.description || "No description"}
                                        </p>
                                    </div>

                                    {active && (
                                        <CheckCircle2
                                            size={18}
                                            className="text-[#546512]"
                                        />
                                    )}

                                </div>

                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-xs text-gray-500">
                                        {role.permissions?.length || 0} permissions
                                    </div>

                                    {!PROTECTED_ROLES.includes(role.name) &&
                                        can(PERMISSIONS.DELETE_ROLE) && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setDeleteRole(role)
                                                }}
                                                className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition cursor-pointer"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}

                                </div>
                            </div>
                        )
                    })}

                </div>
            </div>

            <ConfirmModal
                open={!!deleteRole}
                onClose={() => setDeleteRole(null)}
                onConfirm={confirmDelete}
                loading={loading}
                title="Delete Role"
                variant="danger"
                description={`Delete role "${formatText(deleteRole?.name)}" permanently?`}
            />
        </>
    )
}