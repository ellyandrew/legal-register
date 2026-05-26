"use client"

import { useEffect, useMemo, useState } from "react"

import {
    Layers3,
    Plus,
    Search,
    MapPinned,
    BriefcaseBusiness,
    Scale,
    Pencil,
    Trash2,
    Building2,
    Hash,
    ShieldCheck
} from "lucide-react"

import ConfirmModal from "@/components/ui/ConfirmModal"
import { useToast } from "@/components/ui/Toast"
import ClusterListSkeleton from "@/components/ui/ClusterListSkeleton"

type Cluster = {
    cluster_id: number
    code: string
    name: string
    is_active: boolean
    description: string
    total_cases?: number
    created_at?: string
}

export default function ClusterPage() {

    const toast = useToast()

    const [clusters, setClusters] =
        useState<Cluster[]>([])

    const [loading, setLoading] =
        useState(false)

    const [search, setSearch] =
        useState("")

    const [form, setForm] =
        useState({
            name: "",
            is_active: true,
            description: "",
        })

    const [editing, setEditing] =
        useState<Cluster | null>(null)

    const [saving, setSaving] =
        useState(false)

    const [deleteCluster, setDeleteCluster] =
        useState<Cluster | null>(null)

    const [deleting, setDeleting] =
        useState(false)

    // FETCH
    const fetchClusters = async () => {

        setLoading(true)

        try {

            const res =
                await fetch("/api/settings/clusters/list")

            const data =
                await res.json()

            setClusters(data?.clusters || [])

        } catch (err) {

            toast(
                "Failed to load clusters",
                "error"
            )

        } finally {

            setLoading(false)
        }
    }

    useEffect(() => {
        fetchClusters()
    }, [])

    // FILTER
    const filtered =
        useMemo(() => {

            return clusters.filter(cluster =>
                cluster.name
                    .toLowerCase()
                    .includes(search.toLowerCase())
            )

        }, [clusters, search])

    // SAVE
    const saveCluster = async () => {

        if (!form.name.trim()) {

            toast(
                "Cluster name is required",
                "error"
            )

            return
        }

        setSaving(true)

        try {

            const res = await fetch(
                editing
                    ? `/api/settings/clusters/update/${editing.cluster_id}`
                    : "/api/settings/clusters/create",
                {
                    method: editing ? "PUT" : "POST",
                    body: JSON.stringify(form),
                }
            )

            if (!res.ok)
                throw new Error()

            toast(
                editing
                    ? "Cluster updated"
                    : "Cluster created",
                "success"
            )

            setForm({
                name: "",
                is_active: true,
                description: "",
            })

            setEditing(null)

            fetchClusters()

        } catch (error: any) {

            toast(error.message, "error")

        } finally {

            setSaving(false)
        }
    }

    // DELETE
    const confirmDelete = async () => {

        if (!deleteCluster)
            return

        setDeleting(true)

        try {

            const res = await fetch(
                `/api/settings/clusters/delete/${deleteCluster.cluster_id}`,
                {
                    method: "DELETE",
                }
            )

            if (!res.ok)
                throw new Error()

            toast(
                "Cluster deleted",
                "success"
            )

            setDeleteCluster(null)

            fetchClusters()

        } catch {

            toast(
                "Failed to delete cluster",
                "error"
            )

        } finally {

            setDeleting(false)
        }
    }

    return (
        <>
            <div className="space-y-6">

                {/* HEADER */}
                <div className="bg-white border border-[#e5e7eb] rounded-3xl p-6">

                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                        <div className="flex items-start gap-4">

                            <div className="w-14 h-14 rounded-2xl bg-[#eef2df] flex items-center justify-center">

                                <Layers3
                                    size={28}
                                    className="text-[#546512]"
                                />

                            </div>

                            <div>

                                <h1 className="text-2xl font-bold text-[#1f2937]">

                                    Cluster Management

                                </h1>

                                <p className="text-sm text-gray-500 mt-2 max-w-2xl">

                                    Configure operational legal clusters,
                                    conservation zones, litigation jurisdictions,
                                    and regional legal units used in case assignment.

                                </p>

                            </div>

                        </div>

                        {/* STATS */}
                        <div className="grid grid-cols-2 gap-3">

                            <StatCard
                                icon={Building2}
                                label="Clusters"
                                value={clusters.length}
                            />

                            <StatCard
                                icon={Scale}
                                label="Cases Linked"
                                value={clusters.reduce(
                                    (acc, c) =>
                                        acc + (c.total_cases || 0),
                                    0
                                )}
                            />

                        </div>

                    </div>

                </div>

                {/* GRID */}
                <div className="grid lg:grid-cols-3 gap-6">

                    {/* FORM */}
                    <div className="bg-white border border-[#e5e7eb] rounded-3xl p-6 h-fit">

                        <div className="flex items-center gap-3 mb-6">

                            <div className="w-11 h-11 rounded-xl bg-[#f5f7eb] flex items-center justify-center">

                                <Plus
                                    size={20}
                                    className="text-[#546512]"
                                />

                            </div>

                            <div>

                                <h2 className="font-semibold text-[#1f2937]">

                                    {editing
                                        ? "Update Cluster"
                                        : "Create Cluster"}

                                </h2>

                                <p className="text-sm text-gray-500">

                                    Legal grouping configuration

                                </p>

                            </div>

                        </div>

                        <div className="space-y-6">

                            {/* HEADER */}
                            <div className="flex items-start justify-between gap-4">

                                {!editing && (
                                    <div className="hidden md:flex items-center gap-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-2xl px-4 py-3 w-full">

                                        <div className="w-10 h-10 rounded-xl bg-[#eef2df] flex items-center justify-center">
                                            <Hash
                                                size={18}
                                                className="text-[#546512]"
                                            />
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Cluster Code
                                            </p>

                                            <p className="text-sm font-semibold text-[#1f2937]">
                                                Auto Generated
                                            </p>
                                        </div>

                                    </div>
                                )}

                            </div>

                            {/* FORM */}
                            <div className="space-y-5">

                                {/* NAME */}
                                <div>

                                    <label className="block mb-2 text-sm font-semibold text-[#374151]">

                                        Cluster Name

                                    </label>

                                    <div className="relative">

                                        <MapPinned
                                            size={18}
                                            className="absolute left-4 top-3.5 text-gray-400"
                                        />

                                        <input
                                            value={form.name}
                                            onChange={(e) =>
                                                setForm(prev => ({
                                                    ...prev,
                                                    name: e.target.value,
                                                }))
                                            }
                                            placeholder="e.g Labour & Employment Matters"
                                            className="w-full h-12 rounded-2xl border border-[#d1d5db] bg-white pl-11 pr-4 text-sm text-[#1f2937] focus:outline-none focus:ring-2 focus:ring-[#546512] focus:border-transparent transition"
                                        />

                                    </div>

                                    <p className="text-xs text-gray-500 mt-2">
                                        The cluster name should represent
                                        the operational legal jurisdiction.
                                    </p>

                                </div>

                                {/* DESCRIPTION */}
                                <div>

                                    <label className="block mb-2 text-sm font-semibold text-[#374151]">

                                        Operational Description

                                    </label>

                                    <div className="relative">

                                        <BriefcaseBusiness
                                            size={18}
                                            className="absolute left-4 top-4 text-gray-400"
                                        />

                                        <textarea
                                            rows={5}
                                            value={form.description}
                                            onChange={(e) =>
                                                setForm(prev => ({
                                                    ...prev,
                                                    description: e.target.value,
                                                }))
                                            }
                                            placeholder="Describe the cluster jurisdiction, legal mandate, operational scope, or litigation oversight responsibilities..."
                                            className="w-full rounded-2xl border border-[#d1d5db] bg-white pl-11 pr-4 py-3 text-sm text-[#1f2937] resize-none focus:outline-none focus:ring-2 focus:ring-[#546512] focus:border-transparent transition"
                                        />

                                    </div>

                                </div>

                                {/* STATUS */}
                                {editing && (
                                    <div>

                                        <label className="block mb-2 text-sm font-semibold text-[#374151]">

                                            Cluster Status

                                        </label>

                                        <div className="flex items-center gap-3">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setForm(prev => ({
                                                        ...prev,
                                                        is_active: true,
                                                    }))
                                                }
                                                className={`px-4 h-11 rounded-xl border text-sm font-medium transition cursor-pointer
                                                    ${form.is_active
                                                        ? "bg-green-50 border-green-200 text-green-700"
                                                        : "border-[#d1d5db] text-gray-600 hover:bg-gray-50"
                                                    }`}
                                            >

                                                Active

                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setForm(prev => ({
                                                        ...prev,
                                                        is_active: false,
                                                    }))
                                                }
                                                className={`px-4 h-11 rounded-xl border text-sm font-medium transition cursor-pointer
                                                ${!form.is_active
                                                        ? "bg-red-50 border-red-200 text-red-700"
                                                        : "border-[#d1d5db] text-gray-600 hover:bg-gray-50"
                                                    }`}
                                            >

                                                Inactive

                                            </button>

                                        </div>

                                    </div>
                                )}

                                {/* ACTIONS */}
                                <div className="flex gap-3 pt-2">

                                    {editing && (

                                        <button
                                            onClick={() => {
                                                setEditing(null)

                                                setForm({
                                                    name: "",
                                                    description: "",
                                                    is_active: true,
                                                })
                                            }}
                                            className="flex-1 h-12 rounded-2xl border border-[#d1d5db] bg-white text-sm font-medium text-[#374151] hover:bg-gray-50 transition cursor-pointer"
                                        >

                                            Cancel

                                        </button>

                                    )}

                                    <button
                                        onClick={saveCluster}
                                        disabled={saving}
                                        className="flex-1 h-12 rounded-2xl bg-[#546512] text-white text-sm font-semibold cursor-pointer hover:bg-[#435009] transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >

                                        {saving
                                            ? editing
                                                ? "Updating Cluster..."
                                                : "Creating Cluster..."
                                            : editing
                                                ? "Update Cluster"
                                                : "Create Cluster"}

                                    </button>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* LIST */}
                    <div className="lg:col-span-2 bg-white border border-[#e5e7eb] rounded-3xl p-6">

                        {/* TOP */}
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

                            <div>

                                <h2 className="text-lg font-semibold text-[#1f2937]">

                                    Registered Clusters

                                </h2>

                                <p className="text-sm text-gray-500 mt-1">

                                    Operational legal and litigation clusters

                                </p>

                            </div>

                            {/* SEARCH */}
                            <div className="relative w-full md:w-80">

                                <Search
                                    size={18}
                                    className="absolute left-4 top-3 text-gray-400"
                                />

                                <input
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                    placeholder="Search clusters..."
                                    className="w-full h-11 rounded-2xl border border-[#d1d5db] pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#546512]"
                                />

                            </div>

                        </div>

                        {/* LIST */}
                        <div className="space-y-4 max-h-[520px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">

                            {/* LOADING */}
                            {loading && (
                                <ClusterListSkeleton />
                            )}

                            {/* EMPTY */}
                            {!loading && filtered.length === 0 && (

                                <div className="border border-dashed border-[#d6dcc2] bg-[#fafbf7] rounded-3xl p-12 text-center">

                                    <div className="w-16 h-16 rounded-2xl bg-[#eef2df] flex items-center justify-center mx-auto mb-5">

                                        <Layers3
                                            size={28}
                                            className="text-[#546512]"
                                        />

                                    </div>

                                    <h3 className="font-semibold text-[#1f2937] text-lg">

                                        No Clusters Found

                                    </h3>

                                    <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">

                                        Create legal operational clusters to organize litigation,
                                        compensation claims, wildlife conflict matters,
                                        and legal case assignments.

                                    </p>

                                </div>

                            )}

                            {/* LIST */}
                            {!loading && filtered.map(cluster => (

                                <div
                                    key={cluster.cluster_id}
                                    className="group border border-[#e5e7eb] bg-white rounded-3xl p-5 hover:border-[#546512]/30 hover:shadow-md transition-all duration-200"
                                >

                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start gap-4">
                                                <div className="w-14 h-14 rounded-2xl bg-[#eef2df] flex items-center justify-center shrink-0">
                                                    <Layers3
                                                        size={24}
                                                        className="text-[#546512]"
                                                    />
                                                </div>

                                                {/* DETAILS */}
                                                <div className="flex-1 min-w-0">

                                                    <div className="flex items-center flex-wrap gap-2">

                                                        <h3 className="font-semibold text-[#1f2937] text-base truncate">

                                                            {cluster.name}

                                                        </h3>
                                                        {cluster.code && (

                                                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#eef2df] text-[#546512] border border-[#dfe8c8]">

                                                                {cluster.code}

                                                            </span>

                                                        )}

                                                        {/* STATUS */}
                                                        <span
                                                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border
                                                                ${cluster.is_active
                                                                    ? "bg-green-50 text-green-700 border-green-200"
                                                                    : "bg-red-50 text-red-700 border-red-200"
                                                                }`}
                                                        >

                                                            {cluster.is_active
                                                                ? "Active"
                                                                : "Inactive"}

                                                        </span>

                                                    </div>

                                                    {/* META */}
                                                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-500">

                                                        <span>

                                                            {cluster.total_cases || 0} linked cases

                                                        </span>

                                                        <span>

                                                            Created{" "}
                                                            {new Date(cluster.createdAt)
                                                                .toLocaleDateString()}

                                                        </span>

                                                    </div>

                                                </div>

                                            </div>

                                            {/* DESCRIPTION */}
                                            <div className="mt-5">

                                                <p className="text-sm text-gray-600 leading-relaxed">

                                                    {cluster.description ||
                                                        "No description provided for this cluster."}

                                                </p>

                                            </div>

                                        </div>

                                        {/* ACTIONS */}
                                        <div className="flex items-center gap-2 shrink-0">

                                            <button
                                                onClick={() => {
                                                    setEditing(cluster)

                                                    setForm({
                                                        name: cluster.name,
                                                        description: cluster.description || "",
                                                        is_active: cluster.is_active,
                                                    })
                                                }}
                                                className="w-11 h-11 rounded-2xl border border-[#d1d5db] bg-white flex items-center justify-center hover:bg-[#f9fafb] hover:border-[#546512]/30 transition cursor-pointer"
                                            >

                                                <Pencil
                                                    size={17}
                                                    className="text-[#374151]"
                                                />

                                            </button>

                                            <button
                                                onClick={() =>
                                                    setDeleteCluster(cluster)
                                                }
                                                className="w-11 h-11 rounded-2xl border border-red-200 bg-white text-red-600 flex items-center justify-center hover:bg-red-50 transition cursor-pointer"
                                            >

                                                <Trash2 size={17} />

                                            </button>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                </div>

            </div>

            {/* DELETE MODAL */}
            <ConfirmModal
                open={!!deleteCluster}
                onClose={() =>
                    setDeleteCluster(null)
                }
                onConfirm={confirmDelete}
                loading={deleting}
                title="Delete Cluster"
                variant="danger"
                description={`Are you sure you want to delete "${deleteCluster?.name}"?`}
            />

        </>
    )
}

function StatCard({
    icon: Icon,
    label,
    value,
}: any) {

    return (
        <div className="bg-[#f8faf5] border border-[#e4e7dc] rounded-2xl px-5 py-4 min-w-[150px]">

            <div className="flex items-center justify-between">

                <div>

                    <p className="text-xs uppercase tracking-wide text-gray-500">

                        {label}

                    </p>

                    <h3 className="text-2xl font-bold text-[#1f2937] mt-2">

                        {value}

                    </h3>

                </div>

                <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center border border-[#e5e7eb]">

                    <Icon
                        size={20}
                        className="text-[#546512]"
                    />

                </div>

            </div>

        </div>
    )
}