"use client"

import { useEffect, useState } from "react"
import { formatText } from "@/lib/helper/formatText"

type Role = {
    role_id: number
    name: string
}

type Props = {
    label: string
    resetKey?: number
    onChange: (value: { name: string } | null) => void
}

export default function RoleSelect({ label, onChange, resetKey }: Props) {
    const [roles, setRoles] = useState<Role[]>([])
    const [role, setRole] = useState<string>("")
    const [loadingRoles, setLoadingRoles] = useState(false)

    useEffect(() => {

        if (roles.length > 0) return // Prevent refresh

        setLoadingRoles(true)

        fetch("/api/settings/roles/user-roles")
            .then(res => res.json())
            .then((data: Role[]) => {
                setRoles(data)

                if (data.length === 1) {
                    setRole(data[0].name)
                }
            })
            .finally(() => setLoadingRoles(false))
    }, [])

    useEffect(() => {
        if (!role) {
            onChange(null)
            return
        }

        onChange({ name: role })
    }, [role])

    useEffect(() => {
        setRole("")
    }, [resetKey])

    return (
        <div className="space-y-3 w-full">
            <label className="text-sm font-medium text-gray-700">
                {label}
            </label>

            <select
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512]"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={loadingRoles}
            >
                <option value="">
                    {loadingRoles ? "Loading roles..." : "- select role -"}
                </option>

                {roles.map((r) => (
                    <option key={r.role_id} value={r.name}>
                        {formatText(r.name)}
                    </option>
                ))}
            </select>
        </div>
    )
}