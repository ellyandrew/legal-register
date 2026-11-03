"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Activity, BarChart3, CalendarDays, Download, FileSpreadsheet, FileText, Filter, Gavel, RefreshCw, Search, Scale } from "lucide-react"
import { utils, writeFile } from "xlsx"

type ReportCase = {
  caseNumber: string; referenceNumber: string; stage: string; status: string; filed: string
  region: string; station: string; cluster: string; court: string; courtType: string
  assignedTo: string; cause: string; amountClaimed: number; amountAwarded: number; nextHearing: string | null
}
type ReportData = {
  metrics: { totalCases: number; recentCases: number; activeCases: number; closedCases: number; upcomingHearings: number; awaitingJudgment: number; claimed: number; awarded: number; successRate: number }
  byStatus: { status: string; count: number }[]; byStage: { stage: string; count: number }[]; cases: ReportCase[]
}

const money = (amount: number) => new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(amount)
const label = (value: string) => value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, char => char.toUpperCase())
const date = (value: string | null) => value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"

export default function ReportsPage() {
  const [days, setDays] = useState("30")
  const [category, setCategory] = useState("ALL")
  const [search, setSearch] = useState("")
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true); setError("")
    try {
      const response = await fetch(`/api/reports/overview?days=${days}`)
      if (!response.ok) throw new Error(response.status === 403 ? "You do not have permission to view reports." : "Could not load report data.")
      setData(await response.json())
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load report data.") }
    finally { setLoading(false) }
  }, [days])

  useEffect(() => { void load() }, [load])

  const visibleCases = useMemo(() => (data?.cases ?? []).filter(item => {
    const matchesCategory = category === "ALL" || (category === "LITIGATION" ? true : category === "HEARINGS" ? !!item.nextHearing : category === "FINANCIAL" ? item.amountClaimed > 0 || item.amountAwarded > 0 : true)
    const term = search.trim().toLowerCase()
    return matchesCategory && (!term || [item.caseNumber, item.referenceNumber, item.region, item.station, item.cluster, item.court].some(value => value.toLowerCase().includes(term)))
  }), [data, category, search])

  const exportExcel = () => {
    const worksheet = utils.json_to_sheet(visibleCases.map(item => ({ "Case number": item.caseNumber, "Reference": item.referenceNumber, "Cause of action": item.cause, "Cluster": item.cluster, "Stage": label(item.stage), "Status": label(item.status), "Date filed": date(item.filed), "Region": item.region, "Station": item.station, "Court": item.court, "Court type": item.courtType, "Assigned officer": item.assignedTo, "Amount claimed (KES)": Number(item.amountClaimed), "Amount awarded (KES)": Number(item.amountAwarded), "Next hearing": date(item.nextHearing) })))
    const workbook = utils.book_new(); utils.book_append_sheet(workbook, worksheet, "Cases"); writeFile(workbook, `legal-report-${days}-days.xlsx`)
  }
  const exportCsv = () => {
    const rows = [["Case number", "Reference", "Cause", "Cluster", "Stage", "Status", "Date filed", "Region", "Station", "Court", "Assigned officer", "Amount claimed", "Amount awarded", "Next hearing"], ...visibleCases.map(item => [item.caseNumber, item.referenceNumber, item.cause, item.cluster, label(item.stage), label(item.status), date(item.filed), item.region, item.station, item.court, item.assignedTo, item.amountClaimed, item.amountAwarded, date(item.nextHearing)])]
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `legal-report-${days}-days.csv`; anchor.click(); URL.revokeObjectURL(url)
  }

  const metrics = data?.metrics
  const stats = [
    { title: "Registered cases", value: metrics?.totalCases ?? 0, note: `${metrics?.recentCases ?? 0} filed in selected period`, icon: Scale, color: "bg-blue-50 text-blue-700" },
    { title: "Active cases", value: metrics?.activeCases ?? 0, note: `${metrics?.closedCases ?? 0} closed`, icon: Activity, color: "bg-amber-50 text-amber-700" },
    { title: "Upcoming hearings", value: metrics?.upcomingHearings ?? 0, note: `${metrics?.awaitingJudgment ?? 0} awaiting judgment`, icon: CalendarDays, color: "bg-violet-50 text-violet-700" },
    { title: "Judgment and settlement rate", value: `${metrics?.successRate ?? 0}%`, note: `${money(metrics?.awarded ?? 0)} awarded`, icon: Gavel, color: "bg-emerald-50 text-emerald-700" },
  ]

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3"><div className="rounded-2xl bg-[#546512]/10 p-3 text-[#546512]"><BarChart3 size={25} /></div><div><h1 className="text-2xl font-bold text-gray-900">Reports &amp; Analytics</h1><p className="mt-1 text-sm text-gray-500">Case, hearing, regional and financial reports from the legal register.</p></div></div>
      <div className="flex gap-2"><button onClick={exportExcel} disabled={!data || loading} className="flex h-10 items-center cursor-pointer gap-2 rounded-xl bg-[#546512] px-4 text-sm font-medium text-white disabled:opacity-50"><FileSpreadsheet size={17} />Export Excel</button><Link href="/dashboard" className="flex h-10 items-center rounded-xl border border-gray-300 px-4 text-sm">Close</Link></div>
    </div>

    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-2 font-semibold text-gray-800"><Filter size={18} className="text-[#546512]" />Report filters</div><div className="grid gap-3 md:grid-cols-[1fr_1fr_2fr_auto]">
      <label className="text-xs font-medium text-gray-500">REPORT TYPE<select value={category} onChange={event => setCategory(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-gray-300 px-3 text-sm text-gray-800"><option value="ALL">All reports</option><option value="LITIGATION">Litigation register</option><option value="HEARINGS">Upcoming hearings</option><option value="FINANCIAL">Financial summary</option></select></label>
      <label className="text-xs font-medium text-gray-500">FILED WITHIN<select value={days} onChange={event => setDays(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-gray-300 px-3 text-sm text-gray-800"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 3 months</option><option value="365">Last 12 months</option><option value="3650">All dates</option></select></label>
      <label className="text-xs font-medium text-gray-500">SEARCH CASES<span className="relative mt-1 block"><Search size={16} className="absolute left-3 top-3 text-gray-400" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Case, reference, region, station or court" className="h-11 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm font-normal text-gray-800" /></span></label>
      <button onClick={() => void load()} className="mt-5 flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 text-sm"><RefreshCw size={15} />Refresh</button>
    </div></section>

    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(stat => <div key={stat.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm text-gray-500">{stat.title}</span><span className={`rounded-xl p-2 ${stat.color}`}><stat.icon size={20} /></span></div><div className="mt-3 text-2xl font-bold text-gray-900">{loading ? "—" : stat.value}</div><p className="mt-1 text-xs text-gray-500">{stat.note}</p></div>)}</div>

    <div className="grid gap-6 xl:grid-cols-[1fr_1fr]"><section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><div className="border-b border-gray-100 px-5 py-4"><h2 className="font-semibold">Cases by status</h2><p className="mt-1 text-xs text-gray-500">Current distribution across the case register</p></div><div className="space-y-3 p-5">{(data?.byStatus ?? []).filter(item => item.count).map(item => <div key={item.status} className="flex items-center gap-3"><span className="w-48 truncate text-sm text-gray-600">{label(item.status)}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#71852b]" style={{ width: `${Math.max(3, item.count / Math.max(1, metrics?.totalCases ?? 1) * 100)}%` }} /></div><span className="w-10 text-right text-sm font-semibold">{item.count}</span></div>)}{!loading && !data?.byStatus.some(item => item.count) && <p className="text-sm text-gray-500">No cases found.</p>}</div></section>
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><div className="border-b border-gray-100 px-5 py-4"><h2 className="font-semibold">Financial overview</h2><p className="mt-1 text-xs text-gray-500">Amounts recorded in case financials</p></div><div className="grid gap-4 p-5 sm:grid-cols-2"><div className="rounded-xl bg-gray-50 p-4"><p className="text-sm text-gray-500">Total claimed</p><p className="mt-2 text-xl font-bold">{money(metrics?.claimed ?? 0)}</p></div><div className="rounded-xl bg-gray-50 p-4"><p className="text-sm text-gray-500">Total awarded</p><p className="mt-2 text-xl font-bold">{money(metrics?.awarded ?? 0)}</p></div><div className="sm:col-span-2"><p className="mb-2 text-xs text-gray-500">Case stage totals</p><div className="flex flex-wrap gap-2">{(data?.byStage ?? []).filter(item => item.count).map(item => <span key={item.stage} className="rounded-full bg-[#546512]/10 px-3 py-1 text-xs text-[#546512]">{label(item.stage)} · {item.count}</span>)}</div></div></div></section></div>

    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold">Case report</h2><p className="mt-1 text-xs text-gray-500">{visibleCases.length} matching cases · export includes the current report type and search filter</p></div><button onClick={exportCsv} disabled={!data || loading} className="flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 text-sm disabled:opacity-50"><Download size={15} />Download CSV</button></div><div className="overflow-x-auto"><table className="min-w-[1050px] w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr>{["Case", "Status", "Filed", "Region / station", "Cluster / court", "Officer", "Claimed", "Awarded", "Next hearing"].map(heading => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{visibleCases.slice(0, 100).map(item => <tr key={item.caseNumber} className="hover:bg-gray-50"><td className="px-4 py-3"><div className="font-medium text-gray-900">{item.caseNumber}</div><div className="text-xs text-gray-500">{item.referenceNumber}</div></td><td className="px-4 py-3"><div>{label(item.status)}</div><div className="text-xs text-gray-500">{label(item.stage)}</div></td><td className="px-4 py-3">{date(item.filed)}</td><td className="px-4 py-3">{item.region}<div className="text-xs text-gray-500">{item.station}</div></td><td className="px-4 py-3">{item.cluster}<div className="text-xs text-gray-500">{item.court}</div></td><td className="px-4 py-3">{item.assignedTo}</td><td className="px-4 py-3">{money(Number(item.amountClaimed))}</td><td className="px-4 py-3">{money(Number(item.amountAwarded))}</td><td className="px-4 py-3">{date(item.nextHearing)}</td></tr>)}{!loading && visibleCases.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-gray-500"><FileText className="mx-auto mb-2" size={22} />No cases match these filters.</td></tr>}</tbody></table></div>{visibleCases.length > 100 && <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">Showing first 100 of {visibleCases.length} cases. Exports include all matches.</p>}</section>
  </div>
}
