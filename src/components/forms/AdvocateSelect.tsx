"use client"

import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"

export type AdvocateOption = {
  public_id: string
  full_name: string
  law_firm: string
  is_external: boolean
}

type Props = {
  label: string
  value: AdvocateOption | null
  onChange: (value: AdvocateOption | null) => void
  // advocates already on this party are hidden
  partyId?: string
  error?: string
}

export default function AdvocateSelect({
  label,
  value,
  onChange,
  partyId,
  error,
}: Props) {

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [options, setOptions] = useState<AdvocateOption[]>([])
  const [loading, setLoading] = useState(false)

  const wrapRef = useRef<HTMLDivElement>(null)

  // close when clicking outside
  // useEffect(() => {
  //   const onMouseDown = (e: MouseEvent) => {
  //     if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
  //       setOpen(false)
  //     }
  //   }

  //   document.addEventListener("mousedown", onMouseDown)

  //   return () => document.removeEventListener("mousedown", onMouseDown)
  // }, [])

  // search (after a short pause) while the list is open
  useEffect(() => {
    if (!open) return

    let cancelled = false

    const timer = setTimeout(async () => {

      setLoading(true)

      try {

        const params = new URLSearchParams({ search: search.trim() })

        if (partyId) params.set("party_id", partyId)

        const res = await fetch(`/api/forms/advocates-options?${params}`)
        const data = await res.json()

        if (!cancelled) {
          setOptions(res.ok && data.success ? data.data : [])
        }

      } catch {

        if (!cancelled) setOptions([])

      } finally {

        if (!cancelled) setLoading(false)
      }
    }, 250)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open, search, partyId])

  const select = (option: AdvocateOption) => {
    onChange(option)
    setOpen(false)
    setSearch("")
  }

  return (
    <div ref={wrapRef} className="relative">

      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      {value ? (

        // selected advocate
        <div className="flex items-center justify-between gap-3 border border-gray-300 rounded-xl px-4 py-2.5 bg-white">
          <div>
            <p className="text-sm font-medium text-gray-800">
              {value.full_name}
            </p>
            <p className="text-xs text-gray-500">
              {value.law_firm}
              {value.is_external ? " - external counsel" : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Clear advocate"
            className="text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

      ) : (

        // search box
        <div
          className={`flex items-center border rounded-xl px-3 bg-white focus-within:ring-2 focus-within:ring-[#546512]
            ${error ? "border-red-400" : "border-gray-300"}`}
        >
          <Search size={18} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search advocate by name..."
            className="w-full p-2.5 outline-none text-sm"
          />
        </div>

      )}

      {/* RESULTS */}
      {open && !value && (
        <div className="absolute z-20 mt-1 w-full max-h-100 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg">

          {loading ? (
            <p className="px-4 py-3 text-sm text-gray-400">Searching...</p>
          ) : options.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">
              No advocates found
            </p>
          ) : (
            options.map((option) => (
              <button
                key={option.public_id}
                type="button"
                onClick={() => select(option)}
                className="w-full text-left px-4 py-2.5 hover:bg-[#f8f8f3] cursor-pointer"
              >
                <p className="text-sm font-medium text-gray-800">
                  {option.full_name}
                </p>
                <p className="text-xs text-gray-500">
                  {option.law_firm}
                  {option.is_external ? " - external counsel" : ""}
                </p>
              </button>
            ))
          )}

        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 mt-1.5">{error}</p>
      )}

    </div>
  )
}