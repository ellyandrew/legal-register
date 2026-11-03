"use client"

import { useEffect, useRef, useState } from "react"
import Select from "@/components/forms/Select"

const COURT_TYPES = [
  "Supreme Court",
  "Court of Appeal",
  "High Court",
  "Employment and Labour Relations Court",
  "Environment and Land Court",
  "Magistrate Court",
  "Kadhi Court",
  "Tribunal",
  "Small Claims Court",
]

type Court = {
  court_id: number
  court_name: string
  location: string | null
}

type Props = {
  label: string
  onChange: (value: {
    court_id: number
    court_type: string
    court_name: string
  } | null) => void

  initialCourtId?: number
  initialCourtType?: string

  resetKey?: number
}

export default function CourtSelect({
  label,
  onChange,
  initialCourtId,
  initialCourtType,
  resetKey,
}: Props) {

  const [courts, setCourts] = useState<Court[]>([])
  const [loading, setLoading] = useState(false)

  const [courtType, setCourtType] = useState(initialCourtType ?? "")
  const [court, setCourt] = useState(
    initialCourtId ? String(initialCourtId) : ""
  )

  const pendingCourt = useRef(initialCourtId ? String(initialCourtId) : "")

  useEffect(() => {
    if (initialCourtType) setCourtType(initialCourtType)
  }, [initialCourtType])

  useEffect(() => {
    if (initialCourtId) {
      pendingCourt.current = String(initialCourtId)
      setCourt(String(initialCourtId))
    }
  }, [initialCourtId])

  const firstRun = useRef(true)

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false
      return
    }

    pendingCourt.current = ""
    setCourtType("")
    setCourt("")
  }, [resetKey])

  useEffect(() => {
    if (!courtType) {
      setCourts([])
      return
    }

    let cancelled = false

    setLoading(true)

    fetch(`/api/forms/courts/options?court_type=${encodeURIComponent(courtType)}`)
      .then(res => res.json())
      .then((data: Court[]) => {
        if (cancelled) return

        const list = Array.isArray(data) ? data : []

        setCourts(list)

        if (
          pendingCourt.current &&
          list.some(c => String(c.court_id) === pendingCourt.current)
        ) {
          setCourt(pendingCourt.current)
        } else if (list.length === 1) {
          setCourt(String(list[0].court_id))
        } else {
          setCourt("")
        }

        pendingCourt.current = ""
      })
      .catch(() => {
        if (!cancelled) setCourts([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [courtType])

  // Emit the selected court
  useEffect(() => {
    const selected = courts.find(c => String(c.court_id) === court)

    if (!selected) {
      onChange(null)
      return
    }

    onChange({
      court_id: selected.court_id,
      court_type: courtType,
      court_name: selected.court_name,
    })
  }, [court, courts])

  const handleTypeChange = (value: string) => {
    pendingCourt.current = ""
    setCourtType(value)
    // clear right away so the old court id is never emitted with the new type
    setCourt("")
  }

  return (
    <div className="space-y-3">

      <label className="text-sm font-medium">{label}</label>

      <div className="grid md:grid-cols-2 gap-4">

        <Select
          label="Court Level"
          name="court_type"
          value={courtType}
          onChange={(e) => handleTypeChange(e.target.value)}
          options={COURT_TYPES.map(type => ({
            label: type,
            value: type,
          }))}
        />

        <Select
          label="Court Station"
          name="court_id"
          value={court}
          onChange={(e) => setCourt(e.target.value)}
          options={courts.map(c => ({
            label: c.location
              ? `${c.court_name} - ${c.location}`
              : c.court_name,
            value: String(c.court_id),
          }))}
          disabled={!courtType || loading}
        />

      </div>

    </div>
  )
}