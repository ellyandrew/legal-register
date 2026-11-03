"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"

import {
    ArrowLeft,
    Scale,
    Lock,
    CheckCircle2,
    XCircle,
} from "lucide-react"

import ConfirmModal from "@/components/ui/ConfirmModal"
import UserOverviewCard from "@/components/settings/user/UserOverviewCard"
import RoleManagementCard from "@/components/settings/user/RoleManagementCard"
import { useToast } from "@/components/ui/Toast"
import CreatedCasesPanel from "@/components/settings/user/CreatedCasesPanel"
import AssignedCasesPanel from "@/components/settings/user/AssignedCasesPanel"
import LogsPanel from "@/components/settings/user/LogsPanel"
import UserDetailsSkeleton from "@/components/ui/UserDetailsSkeleton"

import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export default function ViewUserPage() {

    const { id } = useParams()
    const toast = useToast()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const [open, setOpen] = useState(false)
    const [target, setTarget] = useState<"active" | "inactive" | null>(null)

    const { can } = usePermissions()

    const canAssign = can(PERMISSIONS.ASSIGN_PERMISSION)

    useEffect(() => {
        fetchUser()
    }, [])

    async function fetchUser() {

        try {

            setLoading(true)

            const res = await fetch(`/api/settings/users/details/${id}`)

            const data = await res.json()

            console.log(data)

            setUser(data)

        } catch (error) {

            console.error(error)

        } finally {

            setLoading(false)

        }
    }

    const toggleStatus = async () => {
        try {
            setLoading(true)

            const res = await fetch(`/api/settings/users/status/${user.user_id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    field: target,
                }),
            })

            const data = await res.json()

            if (!res.ok) throw new Error(data.error)

            toast(data.message || "Status updated")

            fetchUser()
            setOpen(false)

        } catch (err: any) {
            toast(
        err.message ||
          "Something went wrong",
        "error"
      )
        } finally {
            setLoading(false)
        }
    }

      if (loading) {
        return <UserDetailsSkeleton />
      }

    if (!user) {
        return (
            <div className="p-10">
                <div className="bg-white border border-red-100 rounded-3xl p-10 text-center">
                    <XCircle
                        size={42}
                        className="mx-auto text-red-500"
                    />

                    <h2 className="mt-4 text-xl font-semibold text-gray-800">
                        User Not Found
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                        The requested legal system user could not be located.
                    </p>
                </div>
            </div>
        )
    }

    const primaryRole = user.user_roles?.[0]?.role?.name || "NO ROLE"

    const isActive = user.active

    return (

        <div className="space-y-6">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">

                <div className="flex items-start gap-4">

                    <div className="w-16 h-16 rounded-2xl bg-[#546512]/10 flex items-center justify-center">

                        <Scale
                            size={30}
                            className="text-[#546512]"
                        />

                    </div>

                    <div>

                        <div className="flex flex-wrap items-center gap-3">

                            <h1 className="text-2xl font-bold text-[#1f2937]">
                                Legal User Profile
                            </h1>
                        </div>

                        <p className="text-gray-500 mt-2">
                            Legal operations user management & access oversight
                        </p>

                    </div>

                </div>

                <Link
                    href="/register/settings/users/list"
                    className="h-11 px-5 rounded-xl border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition flex items-center gap-2"
                >
                    <ArrowLeft size={18} />
                    Back to Users
                </Link>
            </div>

            {/* INFORMATION GRID */}
            <div
                className={`grid gap-6 ${canAssign
                    ? "grid-cols-1 2xl:grid-cols-3"
                    : "grid-cols-1 xl:grid-cols-2"
                    }`}
            >

                <div className="space-y-6 2xl:col-span-2">

                    <UserOverviewCard
                        user={user}
                        onUpdated={fetchUser}
                    />

                    <CreatedCasesPanel user={user} />

                    <AssignedCasesPanel user={user} />

                    <LogsPanel user={user} /> 

                </div>

                {/* RIGHT */}
                {canAssign && (

                    <div className="space-y-6">
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">

                                    <Lock
                                        size={20}
                                        className="text-blue-700"
                                    />

                                </div>

                                <div>

                                    <h2 className="text-lg font-semibold text-[#1f2937]">
                                        Access Control
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Roles, permissions & authorization management
                                    </p>

                                </div>

                            </div>

                            <RoleManagementCard
                                user={user}
                                onUpdated={fetchUser}
                            />

                        </div>

                        {/* ACCOUNT STATE */}
                        <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center">
                                    <CheckCircle2
                                        size={20}
                                        className="text-green-700"
                                    />

                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-[#1f2937]">
                                        Account State
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Current operational status
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-4">

                            {user.isActive ? (
                                <StatusRow
                                    label="Account Active - Click to Lock"
                                    value={user.isActive}
                                    invert
                                    onToggle={() => {
                                        setTarget("inactive")
                                        setOpen(true)
                                    }}
                                />
                                ) : ( 
                                <StatusRow
                                    label="User Inactive - Click to Activate"
                                    value={user.isActive}
                                    onToggle={() => {
                                        setTarget("active")
                                        setOpen(true)
                                    }}
                                />
                            )} 
                            </div>

                            <ConfirmModal
                                open={open}
                                onClose={() => setOpen(false)}
                                onConfirm={toggleStatus}
                                title="Update User Status"
                                description={`Are you sure you want to set ${target} status for this user?`}
                                confirmText="Confirm"
                                loading={loading}
                            />

                        </div>
                    </div>

                )}

            </div>
        </div>

    )
}


/* =========================================================
   STATUS ROW
========================================================= */

function StatusRow({
  label,
  value,
  onToggle,
}: any) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between border border-gray-200 rounded-2xl px-4 py-4 hover:border-[#546512] transition cursor-pointer"
    >
      <p className="text-sm text-gray-600">
        {label}
      </p>

      <div
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          value
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {value ? "ACTIVE" : "INACTIVE"}
      </div>
    </button>
  )
}