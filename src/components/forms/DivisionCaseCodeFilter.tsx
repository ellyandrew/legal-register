"use client"

import { useEffect, useState } from "react"
import Select from "@/components/forms/Select"

type DivisionOption = {
  division_id: number
  division_name: string
}

type CaseCodeOption = {
  case_code_id: number
  case_code: string
  description: string | null
}

type Props = {
  courtType: string
  divisionId: number | null
  caseCodeId: number | null
  onDivisionChange: (divisionId: number | null) => void
  onCaseCodeChange: (caseCodeId: number | null) => void
}

export default function DivisionCaseCodeFilter({
  courtType,
  divisionId,
  caseCodeId,
  onDivisionChange,
  onCaseCodeChange,
}: Props) {
  const [divisions, setDivisions] = useState<DivisionOption[]>([])
  const [caseCodes, setCaseCodes] = useState<CaseCodeOption[]>([])
  const [loadingDivisions, setLoadingDivisions] = useState(false)
  const [loadingCaseCodes, setLoadingCaseCodes] = useState(false)

  useEffect(() => {
    if (!courtType) {
      setDivisions([])
      return
    }

    let cancelled = false
    setLoadingDivisions(true)

    fetch(
      `/api/forms/courts/divisions?court_type=${encodeURIComponent(courtType)}`,
      { cache: "no-store" }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load divisions")
        }
        return response.json()
      })
      .then((data: DivisionOption[]) => {
        if (!cancelled) {
          setDivisions(Array.isArray(data) ? data : [])
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDivisions([])
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingDivisions(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [courtType])

  useEffect(() => {
    if (!divisionId) {
      setCaseCodes([])
      return
    }

    let cancelled = false
    setLoadingCaseCodes(true)

    fetch(
      `/api/forms/courts/case-codes?division_id=${divisionId}`,
      { cache: "no-store" }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load case codes")
        }
        return response.json()
      })
      .then((data: CaseCodeOption[]) => {
        if (!cancelled) {
          setCaseCodes(Array.isArray(data) ? data : [])
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCaseCodes([])
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingCaseCodes(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [divisionId])

  return (
    <div className="grid gap-2 md:grid-cols-2">
      <Select
        label=""
        name="division_id"
        placeholder="- all divisions -"
        value={divisionId != null ? String(divisionId) : ""}
        onChange={(event) => {
          const nextId = Number(event.target.value) || null
          onDivisionChange(nextId)
          onCaseCodeChange(null)
        }}
        options={divisions.map((division) => ({
          label: division.division_name,
          value: String(division.division_id),
        }))}
        disabled={!courtType || loadingDivisions}
      />
      <Select
        label=""
        name="case_code_id"
        placeholder="- all case codes -"
        value={caseCodeId != null ? String(caseCodeId) : ""}
        onChange={(event) => {
          onCaseCodeChange(Number(event.target.value) || null)
        }}
        options={caseCodes.map((item) => ({
          label: item.description
            ? `${item.case_code} — ${item.description}`
            : item.case_code,
          value: String(item.case_code_id),
        }))}
        disabled={!divisionId || loadingCaseCodes}
      />
    </div>
  )
}
