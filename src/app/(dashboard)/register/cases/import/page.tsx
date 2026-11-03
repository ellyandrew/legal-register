"use client"

import { useState } from "react"
import Link from "next/link"
import { AlertCircle, CheckCircle2, ChevronLeft, Download, FileSpreadsheet, FileUp, LoaderCircle, UploadCloud } from "lucide-react"

type Validation = {
  valid: boolean; errors: string[]; warnings: string[]
  counts: { cases: number; parties: number; advocates: number }
  cases: { row: number; reference: string; caseNumber: string; filed: string; region: string; station: string; cluster: string; status: string; stage: string; court: string }[]
}

export default function CaseImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [validation, setValidation] = useState<Validation | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState<"validate" | "import" | "" >("")
  const [complete, setComplete] = useState<{ cases: number; parties: number; advocates: number } | null>(null)

  const send = async (mode: "validate" | "import") => {
    if (!file) { setError("Choose an Excel workbook first."); return }
    setBusy(mode); setError("")
    try {
      const form = new FormData(); form.set("file", file)
      const response = await fetch(`/api/cases/import/${mode === "validate" ? "validate" : "commit"}`, { method: "POST", body: form })
      const payload = await response.json()
      if (!response.ok) {
        if (mode === "import" && payload.errors) setValidation(current => current ? { ...current, valid: false, errors: payload.errors } : null)
        throw new Error(payload.error || `Could not ${mode} workbook.`)
      }
      if (mode === "validate") setValidation(payload)
      else { setComplete(payload.imported); setValidation(null); setFile(null) }
    } catch (err) { setError(err instanceof Error ? err.message : `Could not ${mode} workbook.`) }
    finally { setBusy("") }
  }

  return <div className="mx-auto max-w-6xl space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div className="flex items-start gap-3"><div className="rounded-2xl bg-[#546512]/10 p-3 text-[#546512]"><FileSpreadsheet size={25} /></div><div><h1 className="text-2xl font-bold text-gray-900">Import Cases</h1><p className="mt-1 text-sm text-gray-500">Import historical and existing cases from an Excel workbook.</p></div></div><Link href="/register/cases/add" className="flex h-10 w-fit items-center gap-2 rounded-xl border border-gray-300 px-4 text-sm"><ChevronLeft size={17} />Close</Link></div>

    {complete && <div role="status" className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-5 text-green-800"><CheckCircle2 className="mt-0.5 shrink-0" size={21} /><div><p className="font-semibold">Import completed</p><p className="mt-1 text-sm">Imported {complete.cases} cases, {complete.parties} parties, and {complete.advocates} advocate records.</p></div></div>}

    <section className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"><div><h2 className="font-semibold text-gray-900">1. Download the template</h2><p className="mt-1 text-sm leading-relaxed text-gray-500">Use the workbook sheets to list cases, parties and advocates separately. The sheets are blank, with field instructions in the workbook.</p><a href="/api/cases/import/template" className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#546512] px-4 text-sm font-medium text-white hover:bg-[#43510e]"><Download size={17} />Download Excel template</a></div><div className="border-t border-gray-100 pt-5"><h3 className="font-medium text-gray-800">Before uploading</h3><ul className="mt-3 space-y-2 text-sm leading-relaxed text-gray-600"><li>• Keep the sheet names and column headings unchanged.</li><li>• Use unique references in the `114.1`, `114.2` format.</li><li>• A year-only filing date is stored as 1 January of that year.</li><li>• Court location and KWS region/station are separate fields.</li><li>• Use configured region, station, court and cluster names.</li><li>• Existing references or court case numbers will be flagged; they are never overwritten.</li></ul></div></div>

      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"><div><h2 className="font-semibold text-gray-900">2. Upload and validate</h2><p className="mt-1 text-sm text-gray-500">Validation checks required fields, duplicates, configured locations, courts, clusters and related party records before import.</p></div><label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center transition hover:border-[#546512] hover:bg-[#546512]/5"><UploadCloud className="mb-3 text-[#546512]" size={30} /><span className="text-sm font-medium text-gray-800">{file ? file.name : "Choose an Excel workbook"}</span><span className="mt-1 text-xs text-gray-500">.xlsx or .xls · maximum 10 MB</span><input type="file" accept=".xlsx,.xls" className="sr-only" onChange={event => { setFile(event.target.files?.[0] ?? null); setValidation(null); setComplete(null); setError("") }} /></label><div className="flex flex-wrap gap-3"><button onClick={() => void send("validate")} disabled={!file || !!busy} className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#546512] px-4 text-sm font-medium text-[#546512] disabled:opacity-50">{busy === "validate" ? <LoaderCircle className="animate-spin" size={17} /> : <FileUp size={17} />}Validate workbook</button><button onClick={() => void send("import")} disabled={!file || !validation?.valid || !!busy} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#546512] px-4 text-sm font-medium text-white disabled:opacity-50">{busy === "import" ? <LoaderCircle className="animate-spin" size={17} /> : <CheckCircle2 size={17} />}Confirm import</button></div><p className="text-xs text-gray-500">Confirm import re-uploads and validates the workbook again before saving it in one transaction.</p></div>
    </section>

    {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="mt-0.5 shrink-0" size={17} />{error}</div>}
    {validation && <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-gray-900">3. Validation results</h2><p className="mt-1 text-sm text-gray-500">{validation.valid ? "No errors found. Review the cases below, then confirm the import." : "Correct the errors in the workbook and upload it again."}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${validation.valid ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{validation.valid ? "Ready to import" : `${validation.errors.length} error${validation.errors.length === 1 ? "" : "s"}`}</span></div><div className="flex flex-wrap gap-3 text-sm">{[["Cases", validation.counts.cases], ["Parties", validation.counts.parties], ["Advocates", validation.counts.advocates]].map(([label, count]) => <span key={label} className="rounded-lg bg-gray-50 px-3 py-2 text-gray-700"><b>{count}</b> {label}</span>)}</div>{validation.errors.length > 0 && <div className="max-h-56 overflow-auto rounded-xl border border-red-100 bg-red-50 p-4"><ul className="space-y-2 text-sm text-red-800">{validation.errors.map((item, index) => <li key={`${index}-${item}`}>• {item}</li>)}</ul></div>}{validation.warnings.length > 0 && <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">{validation.warnings.map(item => <p key={item}>• {item}</p>)}</div>}<div className="overflow-x-auto rounded-xl border border-gray-200"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr>{["Row", "Our reference", "Court case no.", "Filing date", "Region / station", "Cluster", "Status / stage", "Court"].map(item => <th className="px-3 py-3" key={item}>{item}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{validation.cases.map(item => <tr key={item.reference}><td className="px-3 py-3">{item.row}</td><td className="px-3 py-3 font-medium">{item.reference}</td><td className="px-3 py-3">{item.caseNumber}</td><td className="px-3 py-3">{new Date(item.filed).toLocaleDateString("en-GB")}</td><td className="px-3 py-3">{item.region} / {item.station}</td><td className="px-3 py-3">{item.cluster}</td><td className="px-3 py-3">{item.status}<div className="text-xs text-gray-500">{item.stage}</div></td><td className="px-3 py-3">{item.court}</td></tr>)}</tbody></table></div></section>}
  </div>
}
