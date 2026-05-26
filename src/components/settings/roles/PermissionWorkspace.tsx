"use client"

import { useEffect, useMemo, useState } from "react"

import {
    ShieldCheck,
    Save,
    Search
} from "lucide-react"

import { useToast } from "@/components/ui/Toast"

import { formatText } from "@/lib/helper/formatText"
import { getRoleUI } from "@/lib/helper/role-ui"

import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

const PERMISSION_GROUPS: Record<string, string[]> = {

    CASES: [
        PERMISSIONS.CREATE_CASE,
        PERMISSIONS.VIEW_CASE,
        PERMISSIONS.UPDATE_CASE,
        PERMISSIONS.DELETE_CASE,
        PERMISSIONS.VIEW_ALL_CASES,
        PERMISSIONS.VIEW_REGION_CASES,
        PERMISSIONS.VIEW_STATION_CASES,
        PERMISSIONS.MANAGE_REGION_CASES,
        PERMISSIONS.ASSIGN_CASE,
        PERMISSIONS.UPDATE_CASE_STATUS,
        PERMISSIONS.CLOSE_CASE,
        PERMISSIONS.REOPEN_CASE,
        PERMISSIONS.APPROVE_SETTLEMENT,
        PERMISSIONS.OVERRIDE_CASE_DECISION,
        PERMISSIONS.MANAGE_CLUSTERS,
    ],

    HEARINGS: [
        PERMISSIONS.CREATE_HEARING,
        PERMISSIONS.UPDATE_HEARING,
        PERMISSIONS.VIEW_HEARING,
        PERMISSIONS.DELETE_HEARING,
    ],

    DOCUMENTS: [
        PERMISSIONS.UPLOAD_DOCUMENT,
        PERMISSIONS.VIEW_DOCUMENT,
        PERMISSIONS.DELETE_DOCUMENT,
    ],

    COURT: [
        PERMISSIONS.SUBMIT_CASE_TO_COURT,
        PERMISSIONS.UPDATE_COURT_OUTCOME,
    ],

    REPORTS: [
        PERMISSIONS.EXPORT_CASES,
        PERMISSIONS.VIEW_REPORTS,
        PERMISSIONS.EXPORT_REPORTS,
        PERMISSIONS.VIEW_ANALYTICS,
    ],

    USERS: [
        PERMISSIONS.CREATE_USER,
        PERMISSIONS.VIEW_USER,
        PERMISSIONS.UPDATE_USER,
        PERMISSIONS.DISABLE_USER,
    ],

    SYSTEM: [
        PERMISSIONS.CREATE_ROLE,
        PERMISSIONS.DELETE_ROLE,
        PERMISSIONS.ASSIGN_PERMISSION,
        PERMISSIONS.VIEW_AUDIT_LOGS,
        PERMISSIONS.MANAGE_REGIONS,
        PERMISSIONS.MANAGE_STATIONS,
    ]
}

const formatPermission = (perm: string) =>
    perm
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, l => l.toUpperCase())

export default function PermissionWorkspace({
    role,
    loading,
    onRefresh
}: any) {

    const toast = useToast()

    const { can } = usePermissions()

    const [selected, setSelected] = useState<string[]>([])
    const [saving, setSaving] = useState(false)

    const [search, setSearch] = useState("")

    useEffect(() => {

        if (role) {
            setSelected(role.permissions || [])
        }

    }, [role])

    const filteredGroups = useMemo(() => {

        if (!search.trim()) {
            return PERMISSION_GROUPS
        }

        const result: Record<string, string[]> = {}

        Object.entries(PERMISSION_GROUPS).forEach(([group, perms]) => {

            const matched = perms.filter(p =>
                p.toLowerCase().includes(search.toLowerCase())
            )

            if (matched.length) {
                result[group] = matched
            }
        })

        return result

    }, [search])

    const togglePermission = (perm: string) => {

        setSelected(prev =>
            prev.includes(perm)
                ? prev.filter(p => p !== perm)
                : [...prev, perm]
        )
    }

    const toggleGroup = (perms: string[]) => {

        const allSelected = perms.every(p => selected.includes(p))

        if (allSelected) {
            setSelected(prev => prev.filter(p => !perms.includes(p)))
        } else {
            setSelected(prev => [...new Set([...prev, ...perms])])
        }
    }

    const savePermissions = async () => {

        try {

            setSaving(true)

            const res = await fetch(`/api/settings/roles/${role.role_id}/permissions`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    permissions: selected
                })
            })

            if (!res.ok) {
                throw new Error()
            }

            toast("Permissions updated successfully", "success")

            onRefresh()

        } catch (err) {
            console.error(err)
            toast("Failed to update permissions", "error")
        } finally {
            setSaving(false)
        }
    }

    const roleUI = getRoleUI(role?.name)

    if (loading) {
        return (
            <div className="bg-white border rounded-2xl h-[700px] animate-pulse" />
        )
    }

    if (!role) {
        return (
            <div className="bg-white border rounded-2xl h-[700px] flex items-center justify-center text-gray-400">
                Select role to manage permissions
            </div>
        )
    }

    return (
        <div className="bg-white border rounded-2xl overflow-hidden">

            {/* HEADER */}
            <div className="border-b px-6 py-5">

                <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">

                        <div className="w-11 h-11 rounded-xl bg-[#546512]/10 text-[#546512] flex items-center justify-center">
                            <ShieldCheck size={20} />
                        </div>

                        <div>
                            <h2 className={`font-semibold rounded-full px-3 py-1  ${roleUI.color}`}>

                                {roleUI.label} Permissions
                            </h2>

                        </div>

                    </div>

                    <div className="text-sm text-gray-500">
                        {selected.length} permissions selected
                    </div>

                </div>

                {/* SEARCH */}
                <div className="mt-5 relative">

                    <Search
                        size={18}
                        className="absolute left-3 top-3 text-gray-400"
                    />

                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search permissions..."
                        className="w-full border rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-[#546512]"
                    />

                </div>

            </div>

            {/* BODY */}
            <div className="p-6 max-h-[700px] overflow-y-auto space-y-5">

                {Object.entries(filteredGroups).map(([group, perms]) => {

                    const allSelected = perms.every(p =>
                        selected.includes(p)
                    )

                    return (
                        <div
                            key={group}
                            className="border rounded-2xl overflow-hidden"
                        >

                            <div className="px-5 py-4 bg-gray-50 border-b flex items-center justify-between">

                                <div>
                                    <h3 className="font-semibold text-sm text-gray-900">
                                        {formatText(group)}
                                    </h3>

                                    <p className="text-xs text-gray-500">
                                        {perms.length} permissions
                                    </p>
                                </div>

                                <button
                                    onClick={() => toggleGroup(perms)}
                                    className="text-sm border px-3 py-1.5 rounded-lg hover:bg-[#546512] hover:text-white transition cursor-pointer"
                                >
                                    {allSelected ? "Clear" : "Select All"}
                                </button>

                            </div>

                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 p-5">

                                {perms.map((perm) => {

                                    const active = selected.includes(perm)

                                    return (
                                        <button
                                            key={perm}
                                            onClick={() => togglePermission(perm)}
                                            className={`border rounded-xl p-2 text-left cursor-pointer transition ${active
                                                    ? "border-[#546512] bg-[#546512]/5"
                                                    : "hover:border-gray-400"
                                                }`}
                                        >

                                            <div className="flex items-start gap-3">

                                                <input
                                                    type="checkbox"
                                                    checked={active}
                                                    readOnly
                                                    className="mt-1 cursor-pointer"
                                                />

                                                <div>

                                                    <h4 className="font-medium text-xs text-gray-900">
                                                        {formatPermission(perm)}
                                                    </h4>

                                                    {/* <p className="text-xs text-gray-500 mt-1">
                                                        {perm}
                                                    </p> */}

                                                </div>

                                            </div>

                                        </button>
                                    )
                                })}

                            </div>

                        </div>
                    )
                })}

            </div>

            {/* FOOTER */}

            <div className="border-t px-6 py-4 bg-white">
                {can(PERMISSIONS.ASSIGN_PERMISSION) && (
                <button
                    onClick={savePermissions}
                    disabled={saving}
                    className="bg-[#546512] hover:bg-[#435009] text-white px-6 py-3 rounded-xl cursor-pointer transition flex items-center gap-2 disabled:bg-gray-400"
                >
                    <Save size={18} />

                    {saving ? "Saving..." : "Save Permission Changes"}
                </button>
                )}
            </div>


        </div>
    )
}