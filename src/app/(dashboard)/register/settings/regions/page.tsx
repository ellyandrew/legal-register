"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Building2, LoaderCircle, MapPin, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react"
import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import ConfirmModal from "@/components/ui/ConfirmModal"

type Station = { station_id: number; station_name: string; _count: { users: number; cases: number } }
type Region = { region_id: number; region_name: string; stations: Station[]; _count: { stations: number; users: number; cases: number } }
type Editor = { kind: "region" | "station"; id?: number; name: string }
type DeleteTarget = { kind: "region" | "station"; id: number; name: string }

export default function RegionsPage() {
  const { can, isLoading: permissionsLoading } = usePermissions()
  const canManageRegions = can(PERMISSIONS.MANAGE_REGIONS)
  const canManageStations = can(PERMISSIONS.MANAGE_STATIONS)
  const [regions, setRegions] = useState<Region[]>([])
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [editor, setEditor] = useState<Editor | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleteError, setDeleteError] = useState("")

  const load = useCallback(async () => {
    setLoading(true); setError("")
    try {
      const response = await fetch("/api/settings/regions")
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Could not load regions.")
      setRegions(payload.regions ?? [])
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load regions.") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (regions.length && !regions.some(region => region.region_id === selectedRegionId)) setSelectedRegionId(regions[0].region_id)
    if (!regions.length) setSelectedRegionId(null)
  }, [regions, selectedRegionId])

  const selectedRegion = useMemo(() => regions.find(region => region.region_id === selectedRegionId) ?? null, [regions, selectedRegionId])

  const save = async () => {
    if (!editor || !editor.name.trim()) return
    setBusy(true); setError(""); setNotice("")
    const isRegion = editor.kind === "region"
    const url = isRegion
      ? editor.id ? `/api/settings/regions/${editor.id}` : "/api/settings/regions"
      : `/api/settings/regions/${selectedRegionId}/stations${editor.id ? `/${editor.id}` : ""}`
    try {
      const response = await fetch(url, { method: editor.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [isRegion ? "region_name" : "station_name"]: editor.name.trim() }) })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Could not save changes.")
      if (isRegion && payload.region) setSelectedRegionId(payload.region.region_id)
      setEditor(null); setNotice(`${isRegion ? "Region" : "Station"} ${editor.id ? "updated" : "created"}.`)
      await load()
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save changes.") }
    finally { setBusy(false) }
  }

  const remove = async (kind: "region" | "station", id: number) => {
    setBusy(true); setError(""); setNotice("")
    const url = kind === "region" ? `/api/settings/regions/${id}` : `/api/settings/regions/${selectedRegionId}/stations/${id}`
    try {
      const response = await fetch(url, { method: "DELETE" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || `Could not delete ${kind}.`)
      if (kind === "region" && selectedRegionId === id) setSelectedRegionId(null)
      setNotice(`${kind === "region" ? "Region" : "Station"} deleted.`)
      setDeleteTarget(null)
      await load()
    } catch (err) { setDeleteError(err instanceof Error ? err.message : `Could not delete ${kind}.`) }
    finally { setBusy(false) }
  }

  const askToDelete = (target: DeleteTarget) => {
    setDeleteError("")
    setDeleteTarget(target)
  }

  if (permissionsLoading) return <div className="flex min-h-64 items-center justify-center text-gray-500"><LoaderCircle className="mr-2 animate-spin" size={18} />Loading permissions…</div>
  if (!canManageRegions && !canManageStations) return <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">You don’t have permission to manage regions or stations.</div>

  return <div className="mx-auto max-w-7xl space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div className="flex items-start gap-3"><div className="rounded-2xl bg-[#546512]/10 p-3 text-[#546512]"><MapPin size={25} /></div><div><h1 className="text-2xl font-bold text-gray-900">Regions &amp; Stations</h1><p className="mt-1 text-sm text-gray-500">Manage regions and the KWS stations assigned to each region.</p></div></div><div className="flex gap-2"><button onClick={() => void load()} disabled={loading || busy} className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-300 px-3 text-sm"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh</button><Link href="/register/settings/details" className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-300 px-3 text-sm"><ArrowLeft size={15} />Settings</Link></div></div>

    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</div>}

    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-gray-100 px-5 py-4"><div><h2 className="font-semibold text-gray-900">Regions</h2><p className="mt-0.5 text-xs text-gray-500">{regions.length} configured</p></div>{canManageRegions && <button onClick={() => setEditor({ kind: "region", name: "" })} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#546512] px-3 text-xs font-medium text-white"><Plus size={15} />Add region</button>}</div><div className="max-h-[640px] overflow-y-auto">{loading ? <div className="p-8 text-center text-sm text-gray-500">Loading regions…</div> : regions.length === 0 ? <div className="p-8 text-center text-sm text-gray-500">No regions have been created.</div> : regions.map(region => <button key={region.region_id} onClick={() => { setSelectedRegionId(region.region_id); setNotice("") }} className={`block w-full border-b border-gray-100 px-5 py-4 text-left transition ${selectedRegionId === region.region_id ? "bg-[#546512]/5" : "hover:bg-gray-50"}`}><span className="flex items-center justify-between gap-3"><span className={`font-medium ${selectedRegionId === region.region_id ? "text-[#546512]" : "text-gray-900"}`}>{region.region_name}</span><span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{region._count.stations} stations</span></span><span className="mt-1 block text-xs text-gray-500">{region._count.users} users · {region._count.cases} cases</span></button>)}</div></section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">{selectedRegion ? <div><h2 className="font-semibold text-gray-900">{selectedRegion.region_name}</h2><p className="mt-0.5 text-xs text-gray-500">Stations and records in this region</p></div> : <div><h2 className="font-semibold text-gray-900">Stations</h2><p className="mt-0.5 text-xs text-gray-500">Select a region to view its stations.</p></div>}{selectedRegion && <div className="flex gap-2">{canManageRegions && <><button aria-label="Edit region" onClick={() => setEditor({ kind: "region", id: selectedRegion.region_id, name: selectedRegion.region_name })} className="flex h-9 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-xs hover:border-[#546512] hover:text-[#546512]"><Pencil size={14} />Edit region</button><button aria-label="Delete region" onClick={() => askToDelete({ kind: "region", id: selectedRegion.region_id, name: selectedRegion.region_name })} disabled={busy} className="flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"><Trash2 size={14} />Delete</button></>}{canManageStations && <button onClick={() => setEditor({ kind: "station", name: "" })} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#546512] px-3 text-xs font-medium text-white"><Plus size={15} />Add station</button>}</div>}</div>
        {!selectedRegion ? <div className="p-12 text-center text-sm text-gray-500">Choose a region from the list to manage its stations.</div> : selectedRegion.stations.length === 0 ? <div className="p-12 text-center"><Building2 size={28} className="mx-auto text-gray-300" /><p className="mt-3 text-sm text-gray-500">No stations in {selectedRegion.region_name} yet.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-3 font-medium">Station</th><th className="px-5 py-3 font-medium">Users</th><th className="px-5 py-3 font-medium">Cases</th><th className="px-5 py-3 text-right font-medium">Actions</th></tr></thead><tbody className="divide-y divide-gray-100">{selectedRegion.stations.map(station => <tr key={station.station_id} className="hover:bg-gray-50"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#546512]/10 text-[#546512]"><Building2 size={17} /></span><span className="font-medium text-gray-900">{station.station_name}</span></div></td><td className="px-5 py-4 text-gray-600">{station._count.users}</td><td className="px-5 py-4 text-gray-600">{station._count.cases}</td><td className="px-5 py-4"><div className="flex justify-end gap-2">{canManageStations && <><button onClick={() => setEditor({ kind: "station", id: station.station_id, name: station.station_name })} className="flex h-8 items-center gap-1 rounded-lg border border-gray-300 px-2.5 text-xs hover:border-[#546512] hover:text-[#546512]"><Pencil size={13} />Edit</button><button onClick={() => askToDelete({ kind: "station", id: station.station_id, name: station.station_name })} disabled={busy} className="flex h-8 items-center gap-1 rounded-lg border border-red-200 px-2.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"><Trash2 size={13} />Delete</button></>}</div></td></tr>)}</tbody></table></div>}
      </section>
    </div>

    {editor && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setEditor(null) }}><section role="dialog" aria-modal="true" aria-labelledby="location-editor-title" className="w-full max-w-md rounded-2xl bg-white shadow-2xl"><div className="flex items-start justify-between border-b border-gray-100 px-5 py-4"><div><h2 id="location-editor-title" className="font-semibold text-gray-900">{editor.id ? "Edit" : "Add"} {editor.kind}</h2>{editor.kind === "station" && <p className="mt-1 text-xs text-gray-500">Region: {selectedRegion?.region_name}</p>}</div><button onClick={() => setEditor(null)} disabled={busy} aria-label="Close" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><X size={18} /></button></div><div className="p-5"><label htmlFor="location-name" className="block text-sm font-medium text-gray-700">{editor.kind === "region" ? "Region name" : "Station name"}<input id="location-name" autoFocus maxLength={191} value={editor.name} onChange={event => setEditor({ ...editor, name: event.target.value })} onKeyDown={event => { if (event.key === "Enter") void save() }} className="mt-2 h-11 w-full rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-[#546512]" placeholder={`Enter ${editor.kind.toLowerCase()} name`} /></label>{error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}</div><div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4"><button onClick={() => setEditor(null)} disabled={busy} className="h-10 rounded-xl border border-gray-300 px-4 text-sm">Cancel</button><button onClick={() => void save()} disabled={!editor.name.trim() || busy} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#546512] px-4 text-sm font-medium text-white disabled:opacity-50">{busy && <LoaderCircle size={15} className="animate-spin" />}{editor.id ? "Save changes" : "Create"}</button></div></section></div>}
    <ConfirmModal open={!!deleteTarget} onClose={() => { if (!busy) { setDeleteTarget(null); setDeleteError("") } }} onConfirm={() => { if (deleteTarget) void remove(deleteTarget.kind, deleteTarget.id) }} loading={busy} variant="danger" title={`Delete ${deleteTarget?.kind ?? "record"}?`} description={`${deleteError ? `${deleteError} ` : ""}Delete “${deleteTarget?.name ?? ""}”? Records that use it must be reassigned first.`} confirmText="Delete" />
  </div>
}
