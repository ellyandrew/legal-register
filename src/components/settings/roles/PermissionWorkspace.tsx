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
    // CASE MANAGEMENT
    CASES: [
        PERMISSIONS.CREATE_CASE,
        PERMISSIONS.VIEW_CASE,
        PERMISSIONS.VIEW_ALL_CASES,
        PERMISSIONS.VIEW_REGION_CASES,
        PERMISSIONS.VIEW_STATION_CASES,
        PERMISSIONS.MANAGE_REGION_CASES,
        PERMISSIONS.UPDATE_CASE,
        PERMISSIONS.DELETE_CASE,
        PERMISSIONS.ASSIGN_CASE,
        PERMISSIONS.UPDATE_CASE_STATUS,
        PERMISSIONS.SUBMIT_CASE_TO_COURT,
        PERMISSIONS.CLOSE_CASE,
        PERMISSIONS.REOPEN_CASE,
        PERMISSIONS.OVERRIDE_CASE_DECISION,
        PERMISSIONS.VIEW_CASE_HISTORY,
        PERMISSIONS.MANAGE_CLUSTERS,
    ],

    // RELATED CASES
    CASE_RELATIONSHIPS: [
        PERMISSIONS.LINK_CASES,
        PERMISSIONS.UNLINK_CASES,
    ],

    // PARTIES
    PARTIES: [
        PERMISSIONS.CREATE_PARTY,
        PERMISSIONS.VIEW_PARTIES,
        PERMISSIONS.UPDATE_PARTY,
        PERMISSIONS.DELETE_PARTY,
        PERMISSIONS.MANAGE_CASE_PARTIES,
    ],

    // COURTS
    COURTS: [
        PERMISSIONS.CREATE_COURT,
        PERMISSIONS.VIEW_COURTS,
        PERMISSIONS.UPDATE_COURT,
        PERMISSIONS.DELETE_COURT,
        PERMISSIONS.MANAGE_COURTS,
        PERMISSIONS.CREATE_DIVISION,
        PERMISSIONS.VIEW_DIVISIONS,
        PERMISSIONS.UPDATE_DIVISION,
        PERMISSIONS.DELETE_DIVISION,
        PERMISSIONS.CREATE_CASE_CODE,
        PERMISSIONS.VIEW_CASE_CODES,
        PERMISSIONS.UPDATE_CASE_CODE,
        PERMISSIONS.DELETE_CASE_CODE,
    ],

    // HEARINGS AND COURT OUTCOMES
    HEARINGS: [
        PERMISSIONS.CREATE_HEARING,
        PERMISSIONS.VIEW_HEARING,
        PERMISSIONS.UPDATE_HEARING,
        PERMISSIONS.DELETE_HEARING,
        PERMISSIONS.RESCHEDULE_HEARING,
        PERMISSIONS.CANCEL_HEARING,
        PERMISSIONS.UPDATE_COURT_OUTCOME,
    ],

    // ADVOCATES
    ADVOCATES: [
        PERMISSIONS.CREATE_ADVOCATE,
        PERMISSIONS.VIEW_ADVOCATES,
        PERMISSIONS.UPDATE_ADVOCATE,
        PERMISSIONS.DELETE_ADVOCATE,
        PERMISSIONS.MANAGE_CASE_ADVOCATES,
    ],

    // CASE ACTIVITIES
    CASE_ACTIVITIES: [
        PERMISSIONS.CREATE_CASE_ACTIVITY,
        PERMISSIONS.VIEW_CASE_ACTIVITIES,
        PERMISSIONS.UPDATE_CASE_ACTIVITY,
        PERMISSIONS.DELETE_CASE_ACTIVITY,
        PERMISSIONS.COMPLETE_CASE_ACTIVITY,
    ],

    // CASE EXPENSES
    CASE_EXPENSES: [
        PERMISSIONS.CREATE_CASE_EXPENSE,
        PERMISSIONS.VIEW_CASE_EXPENSES,
        PERMISSIONS.UPDATE_CASE_EXPENSE,
        PERMISSIONS.DELETE_CASE_EXPENSE,
        PERMISSIONS.APPROVE_CASE_EXPENSE,
        PERMISSIONS.REJECT_CASE_EXPENSE,
    ],

    // CASE PAYMENTS AND FINANCIAL RECORDS
    FINANCIALS: [
        PERMISSIONS.RECORD_CASE_PAYMENT,
        PERMISSIONS.VERIFY_CASE_PAYMENT,
        PERMISSIONS.VIEW_CASE_FINANCIALS,
        PERMISSIONS.MANAGE_CASE_FINANCIALS,
    ],

    // AWARDS AND SETTLEMENTS
    AWARDS_SETTLEMENTS: [
        PERMISSIONS.CREATE_CASE_AWARD,
        PERMISSIONS.VIEW_CASE_AWARDS,
        PERMISSIONS.UPDATE_CASE_AWARD,
        PERMISSIONS.MANAGE_SETTLEMENTS,
        PERMISSIONS.APPROVE_SETTLEMENT,
    ],

    // DOCUMENTS
    DOCUMENTS: [
        PERMISSIONS.UPLOAD_DOCUMENT,
        PERMISSIONS.VIEW_DOCUMENT,
        PERMISSIONS.DELETE_DOCUMENT,
    ],

    // REPORTS AND ANALYTICS
    REPORTS: [
        PERMISSIONS.VIEW_REPORTS,
        PERMISSIONS.EXPORT_REPORTS,
        PERMISSIONS.EXPORT_CASES,
        PERMISSIONS.VIEW_ANALYTICS,
    ],

    // USERS
    USERS: [
        PERMISSIONS.CREATE_USER,
        PERMISSIONS.VIEW_USER,
        PERMISSIONS.UPDATE_USER,
        PERMISSIONS.DISABLE_USER,
    ],

    // SYSTEM, SETTINGS AND ACCESS CONTROL
    SYSTEM: [
        PERMISSIONS.CREATE_ROLE,
        PERMISSIONS.DELETE_ROLE,
        PERMISSIONS.ASSIGN_PERMISSION,
        PERMISSIONS.VIEW_AUDIT_LOGS,
        PERMISSIONS.MANAGE_REGIONS,
        PERMISSIONS.MANAGE_STATIONS,
    ],
};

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
