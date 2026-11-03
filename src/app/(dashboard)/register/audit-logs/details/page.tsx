"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Activity, CalendarDays, ChevronLeft, ChevronRight, Clock3, Download, Eye, FileClock, Filter, MapPin, Monitor, RotateCcw, Search, Shield, User, X } from "lucide-react"

type AuditLog = {
  log_id: string; user_id: string; action: string; entity: string; entity_id: string | null
  description: string | null; ip_address: string | null; user_agent: string | null; createdAt: string
  roles: string[]; location: string
  user: { full_name: string; username: string; email: string; region: { region_name: string } | null; station: { station_name: string } | null }
}
type AuditDetail = AuditLog & { meta: unknown }
type ApiResult = { data: AuditLog[]; filters: { actions: string[]; entities: string[] }; pagination: { total: number; page: number; limit: number; totalPages: number } }
const label = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, char => char.toUpperCase())
const formatDate = (value: string) => new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })

export default function AuditLogsPage() {
  const [search, setSearch] = useState("")
  const [action, setAction] = useState("")
  const [entity, setEntity] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<ApiResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<AuditDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError("")
    const params = new URLSearchParams({ search, action, entity, from, to, page: String(page), limit: "20" })
    try {
      const response = await fetch(`/api/audit-logs?${params}`)
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Failed to load audit logs")
      setResult(payload)
    } catch (err) { setError(err instanceof Error ? err.message : "Failed to load audit logs") }
    finally { setLoading(false) }
  }, [search, action, entity, from, to, page])

  useEffect(() => { void load() }, [load])

  const openDetail = async (id: string) => {
    setDetailLoading(true); setSelected(null)
    try {
      const response = await fetch(`/api/audit-logs/${id}`)
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || "Could not load log details")
      setSelected(payload)
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load log details") }
    finally { setDetailLoading(false) }
  }

  const reset = () => { setSearch(""); setAction(""); setEntity(""); setFrom(""); setTo(""); setPage(1) }
  const exportUrl = `/api/audit-logs/export?${new URLSearchParams({ search, action, entity, from, to })}`
  const total = result?.pagination.total ?? 0
  const pageCount = result?.pagination.totalPages ?? 1
  const start = total ? (page - 1) * 20 + 1 : 0
  const end = Math.min(page * 20, total)

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-start gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#546512]/10 text-[#546512]"><FileClock size={28} /></div><div><h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1><p className="mt-1 text-sm text-gray-500">Review recorded user actions, changes and system access events.</p></div></div><div className="flex gap-3"><a href={exportUrl} className="flex h-11 items-center gap-2 rounded-xl border border-[#546512] px-4 text-sm font-medium text-[#546512] hover:bg-[#546512] hover:text-white"><Download size={18} />Export CSV</a><Link href="/dashboard" className="flex h-11 items-center gap-2 rounded-xl border border-gray-300 px-4 text-sm"><X size={18} />Close</Link></div></div>

    <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-2 font-semibold text-gray-800"><Filter size={18} className="text-[#546512]" />Filter logs</div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
      <label className="relative md:col-span-2"><span className="sr-only">Search logs</span><Search size={17} className="absolute left-3 top-3 text-gray-400" /><input value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} placeholder="Search user, action, description or ID" className="h-11 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm outline-none focus:border-[#546512]" /></label>
      <select aria-label="Filter by entity" value={entity} onChange={event => { setEntity(event.target.value); setPage(1) }} className="h-11 rounded-xl border border-gray-300 px-3 text-sm"><option value="">All entities</option>{(result?.filters.entities ?? []).map(value => <option key={value} value={value}>{label(value)}</option>)}</select>
      <select aria-label="Filter by action" value={action} onChange={event => { setAction(event.target.value); setPage(1) }} className="h-11 rounded-xl border border-gray-300 px-3 text-sm"><option value="">All actions</option>{(result?.filters.actions ?? []).map(value => <option key={value} value={value}>{label(value)}</option>)}</select>
      <input aria-label="From date" type="date" value={from} onChange={event => { setFrom(event.target.value); setPage(1) }} className="h-11 rounded-xl border border-gray-300 px-3 text-sm" />
      <div className="flex gap-2"><input aria-label="To date" type="date" value={to} onChange={event => { setTo(event.target.value); setPage(1) }} className="h-11 min-w-0 flex-1 rounded-xl border border-gray-300 px-3 text-sm" /><button onClick={reset} title="Reset filters" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-300 hover:border-[#546512] hover:text-[#546512]"><RotateCcw size={16} /></button></div>
    </div></section>

    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-gray-200 px-6 py-5"><div><h2 className="font-semibold text-gray-800">Activity records</h2><p className="mt-1 text-sm text-gray-500">{loading ? "Loading audit records…" : `${total.toLocaleString()} audit log entries`}</p></div><div className="hidden items-center gap-2 text-sm text-gray-500 md:flex"><Shield size={16} />Recorded system activity</div></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1050px]"><thead className="border-b border-gray-200 bg-[#f8f9f1]"><tr className="text-left text-sm text-gray-600">{["User", "Action", "Entity", "Reference", "System info", "Date & time", "Details"].map(title => <th key={title} className="px-5 py-4 font-medium">{title}</th>)}</tr></thead><tbody>{loading ? <tr><td colSpan={7} className="px-6 py-16 text-center text-sm text-gray-500">Loading activity records…</td></tr> : result?.data.length ? result.data.map(log => <tr key={log.log_id} className="border-b border-gray-100 hover:bg-gray-50"><td className="px-5 py-4"><div className="flex items-start gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#546512]/10 text-[#546512]"><User size={17} /></div><div><p className="text-sm font-medium text-gray-900">{log.user.full_name}</p><p className="mt-1 text-xs text-gray-500">{log.roles.map(label).join(", ") || log.user.username}</p></div></div></td><td className="px-5 py-4"><div className="flex items-center gap-2 text-sm"><Activity size={15} className="text-[#546512]" />{label(log.action)}</div>{log.description && <p className="mt-1 max-w-64 truncate text-xs text-gray-500">{log.description}</p>}</td><td className="px-5 py-4"><span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">{label(log.entity)}</span></td><td className="px-5 py-4 text-sm font-medium text-[#546512]">{log.entity_id ?? "—"}</td><td className="px-5 py-4"><div className="space-y-1 text-xs text-gray-600"><div className="flex items-center gap-2"><Monitor size={13} />{log.user_agent || "Unknown client"}</div><div className="flex items-center gap-2"><MapPin size={13} />{log.location}</div><div className="text-gray-400">{log.ip_address || "IP not recorded"}</div></div></td><td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600"><span className="flex items-center gap-2"><Clock3 size={14} className="text-gray-400" />{formatDate(log.createdAt)}</span></td><td className="px-5 py-4"><button onClick={() => void openDetail(log.log_id)} aria-label={`View details for log ${log.log_id}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 hover:border-[#546512] hover:text-[#546512]"><Eye size={16} /></button></td></tr>) : <tr><td colSpan={7} className="px-6 py-16 text-center"><div className="flex flex-col items-center gap-3 text-gray-400"><FileClock size={34} /><p className="text-sm">No audit logs found for these filters.</p></div></td></tr>}</tbody></table></div>
      <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 md:flex-row"><p className="text-sm text-gray-500">Showing {start}–{end} of {total.toLocaleString()} logs</p><div className="flex items-center gap-2"><button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage(value => Math.max(1, value - 1))} className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-300 disabled:opacity-40"><ChevronLeft size={18} /></button><span className="px-3 text-sm text-gray-600">Page {page} of {pageCount}</span><button aria-label="Next page" disabled={page >= pageCount || loading} onClick={() => setPage(value => Math.min(pageCount, value + 1))} className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-300 disabled:opacity-40"><ChevronRight size={18} /></button></div></div>
    </section>

    {(selected || detailLoading) && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null) }}><section role="dialog" aria-modal="true" aria-labelledby="audit-detail-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><div className="flex items-start justify-between border-b border-gray-200 p-5"><div><h2 id="audit-detail-title" className="text-lg font-semibold">Audit log details</h2>{selected && <p className="mt-1 text-sm text-gray-500">Log #{selected.log_id} · {formatDate(selected.createdAt)}</p>}</div><button onClick={() => setSelected(null)} aria-label="Close details" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X size={19} /></button></div>{detailLoading ? <p className="p-8 text-center text-sm text-gray-500">Loading log details…</p> : selected && <div className="space-y-5 p-5"><div className="grid gap-4 sm:grid-cols-2">{[["User", selected.user.full_name], ["Username", selected.user.username], ["Email", selected.user.email], ["Roles", selected.roles.map(label).join(", ") || "—"], ["Action", label(selected.action)], ["Entity", label(selected.entity)], ["Entity ID", selected.entity_id ?? "—"], ["Location", selected.location], ["IP address", selected.ip_address ?? "Not recorded"], ["User agent", selected.user_agent ?? "Not recorded"]].map(([title, value]) => <div key={title}><p className="text-xs font-medium uppercase tracking-wide text-gray-400">{title}</p><p className="mt-1 break-words text-sm text-gray-800">{value}</p></div>)}</div><div><p className="text-xs font-medium uppercase tracking-wide text-gray-400">Description</p><p className="mt-1 text-sm text-gray-800">{selected.description || "No description recorded."}</p></div><div><p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Recorded changes and metadata</p><pre className="max-h-64 overflow-auto rounded-xl bg-gray-50 p-4 text-xs text-gray-700">{selected.meta ? JSON.stringify(selected.meta, null, 2) : "No change metadata recorded."}</pre></div></div>}</section></div>}
  </div>
}
