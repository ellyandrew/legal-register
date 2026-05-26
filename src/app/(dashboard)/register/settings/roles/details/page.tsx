"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ShieldCheck, X } from "lucide-react"

import { useToast } from "@/components/ui/Toast"

import RoleStats from "@/components/settings/roles/RoleStats"
import RoleCreateCard from "@/components/settings/roles/RoleCreateCard"
import RoleDirectory from "@/components/settings/roles/RoleDirectory"
import PermissionWorkspace from "@/components/settings/roles/PermissionWorkspace"

export default function RolesPage() {

  const toast = useToast()

  const [roles, setRoles] = useState<any[]>([])
  const [permissions, setPermissions] = useState<string[]>([])
  const [selectedRole, setSelectedRole] = useState<any>(null)

  const [loading, setLoading] = useState(true)

  const fetchData = async () => {

    setLoading(true)

    try {

      const res = await fetch("/api/settings/roles/list")

      if (!res.ok) {
        throw new Error("Failed")
      }

      const data = await res.json()

      setRoles(data?.roles ?? [])
      setPermissions(data?.permissions ?? [])

      if (!selectedRole && data?.roles?.length) {
        setSelectedRole(data.roles[0])
      }

    } catch (err) {
      console.error(err)
      toast("Failed to load roles", "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="bg-white border rounded-2xl px-6 py-5 flex items-center justify-between">

        <div className="flex items-center gap-4">

          <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 text-[#546512] flex items-center justify-center">
            <ShieldCheck size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Role & Permission Management
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Configure legal system access levels, user authority and operational permissions
            </p>
          </div>

        </div>

        <Link
          href="/register/settings/details"
          className="border border-[#546512] text-[#546512] px-4 py-2 rounded-xl hover:bg-[#546512] hover:text-white transition flex items-center gap-2"
        >
          <X size={18} />
          Close
        </Link>

      </div>

      {/* STATS */}
      <RoleStats
        roles={roles}
      />

      {/* MAIN */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-3 space-y-6">

          <RoleCreateCard
            onSuccess={fetchData}
          />

          <RoleDirectory
            roles={roles}
            loading={loading}
            selectedRole={selectedRole}
            onSelect={setSelectedRole}
            onRefresh={fetchData}
          />

        </div>

        {/* RIGHT */}
        <div className="xl:col-span-9">
          <PermissionWorkspace
            role={selectedRole}
            permissions={permissions}
            loading={loading}
            onRefresh={fetchData}
          />
        </div>

      </div>

    </div>
  )
}