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

type SelectedCourt = {
  court_id: number
  court_type: string
  court_name: string
}

type Props = {
  label: string
  courtType: string
  courtId?: number | null
  onCourtTypeChange: (courtType: string) => void
  onChange: (value: SelectedCourt | null) => void
  resetKey?: number
}

export default function CourtSelect({
  label,
  courtType,
  courtId,
  onCourtTypeChange,
  onChange,
  resetKey,
}: Props) {
  const [courts, setCourts] = useState<Court[]>([])
  const [loading, setLoading] = useState(false)
  const [loadedCourtType, setLoadedCourtType] = useState<string | null>(null)
  const previousResetKey = useRef(resetKey)

  useEffect(() => {
    if (previousResetKey.current === resetKey) {
      return
    }

    previousResetKey.current = resetKey
    onCourtTypeChange("")
    onChange(null)
  }, [resetKey, onChange, onCourtTypeChange])

  useEffect(() => {
    if (!courtType) {
      setCourts([])
      setLoadedCourtType("")
      return
    }

    let cancelled = false
    setLoading(true)

    fetch(
      `/api/forms/courts/options?court_type=${encodeURIComponent(courtType)}`,
      { cache: "no-store" }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load courts")
        }
        return response.json()
      })
      .then((data: Court[]) => {
        if (cancelled) {
          return
        }

        const list = Array.isArray(data) ? data : []
        setCourts(list)
        setLoadedCourtType(courtType)
      })
      .catch(() => {
        if (!cancelled) {
          setCourts([])
          setLoadedCourtType(courtType)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [courtType])

  useEffect(() => {
    if (loadedCourtType !== courtType) {
      return
    }

    const selected = courts.find((item) => item.court_id === courtId)
    if (selected) {
      return
    }

    const nextCourt = courtId == null && courts.length === 1
      ? courts[0]
      : null

    onChange(
      nextCourt
        ? {
            court_id: nextCourt.court_id,
            court_type: courtType,
            court_name: nextCourt.court_name,
          }
        : null
    )
  }, [loadedCourtType, courtType, courts, courtId, onChange])

  const handleCourtTypeChange = (nextCourtType: string) => {
    setCourts([])
    setLoadedCourtType(null)
    setLoading(Boolean(nextCourtType))
    onCourtTypeChange(nextCourtType)
    onChange(null)
  }

  const handleCourtChange = (nextCourtId: string) => {
    const selected = courts.find(
      (item) => String(item.court_id) === nextCourtId
    )

    onChange(
      selected
        ? {
            court_id: selected.court_id,
            court_type: courtType,
            court_name: selected.court_name,
          }
        : null
    )
  }

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">{label}</label>
      <div className="grid gap-4 md:grid-cols-2">
        <Select
          label="Court Level"
          name="court_type"
          value={courtType}
          onChange={(event) => handleCourtTypeChange(event.target.value)}
          options={COURT_TYPES.map((type) => ({
            label: type,
            value: type,
          }))}
        />
        <Select
          label="Court Station"
          name="court_id"
          value={courtId != null ? String(courtId) : ""}
          onChange={(event) => handleCourtChange(event.target.value)}
          options={courts.map((court) => ({
            label: court.location
              ? `${court.court_name} - ${court.location}`
              : court.court_name,
            value: String(court.court_id),
          }))}
          disabled={!courtType || loading}
        />
      </div>
    </div>
  )
}
