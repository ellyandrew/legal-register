"use client"

import { useEffect, useRef, useState } from "react"
import Select from "@/components/forms/Select"
import { GitBranch, Hash } from "lucide-react"

type Division = { division_id: number; division_name: string }
type CaseCode = { case_code_id: number; case_code: string; description: string | null }
export type CaseClassification = { division_id: number; case_code_id: number }

type Props = {
  courtType: string
  value?: CaseClassification | null
  onChange: (value: CaseClassification | null) => void
  error?: string
}

export default function CaseClassificationSelect({
  courtType,
  value,
  onChange,
  error,
}: Props) {
  const [divisions, setDivisions] = useState<Division[]>([])
  const [codes, setCodes] = useState<CaseCode[]>([])
  const [divisionId, setDivisionId] = useState(value?.division_id ? String(value.division_id) : "")
  const [codeId, setCodeId] = useState(value?.case_code_id ? String(value.case_code_id) : "")
  const [loadingDivisions, setLoadingDivisions] = useState(false)
  const [loadingCodes, setLoadingCodes] = useState(false)
  const pendingValue = useRef(value)
  const previousCourtType = useRef(courtType)

  useEffect(() => {
    if (previousCourtType.current !== courtType) {
      previousCourtType.current = courtType
      pendingValue.current = undefined
      setDivisionId("")
      setCodeId("")
      setDivisions([])
      setCodes([])
      onChange(null)
    }
    if (!courtType) return

    let cancelled = false
    setLoadingDivisions(true)
    fetch(`/api/forms/courts/divisions?court_type=${encodeURIComponent(courtType)}`, { cache: "no-store" })
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then((data: Division[]) => {
        if (cancelled) return
        const list = Array.isArray(data) ? data : []
        setDivisions(list)
        if (pendingValue.current && list.some(item => item.division_id === pendingValue.current?.division_id)) {
          setDivisionId(String(pendingValue.current.division_id))
        }
      })
      .catch(() => { if (!cancelled) setDivisions([]) })
      .finally(() => { if (!cancelled) setLoadingDivisions(false) })
    return () => { cancelled = true }
  }, [courtType])

  useEffect(() => {
    setCodes([])
    setCodeId("")
    if (!divisionId) return
    let cancelled = false
    setLoadingCodes(true)
    fetch(`/api/forms/courts/case-codes?division_id=${encodeURIComponent(divisionId)}`, { cache: "no-store" })
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then((data: CaseCode[]) => {
        if (cancelled) return
        const list = Array.isArray(data) ? data : []
        setCodes(list)
        if (pendingValue.current && list.some(item => item.case_code_id === pendingValue.current?.case_code_id)) {
          setCodeId(String(pendingValue.current.case_code_id))
        }
        pendingValue.current = undefined
      })
      .catch(() => { if (!cancelled) setCodes([]) })
      .finally(() => { if (!cancelled) setLoadingCodes(false) })
    return () => { cancelled = true }
  }, [divisionId])

  useEffect(() => {
    const division = divisions.find(item => String(item.division_id) === divisionId)
    const code = codes.find(item => String(item.case_code_id) === codeId)
    onChange(division && code ? { division_id: division.division_id, case_code_id: code.case_code_id } : null)
  }, [divisions, divisionId, codes, codeId, onChange])

  return (
    <div className="space-y-2">
      <div className="grid md:grid-cols-2 gap-4">
        <Select
          label="Division"
          icon={GitBranch}
          name="division_id"
          value={divisionId}
          onChange={(event) => {
            pendingValue.current = undefined
            setDivisionId(event.target.value)
            setCodeId("")
          }}
          disabled={!courtType || loadingDivisions}
          options={divisions.map((item) => ({
            label: item.division_name,
            value: String(item.division_id),
          }))}
        />
        <Select
          label="Case Code"
          icon={Hash}
          name="case_code_id"
          value={codeId}
          onChange={(event) => setCodeId(event.target.value)}
          disabled={!divisionId || loadingCodes}
          options={codes.map((item) => ({
            label: item.description
              ? `${item.case_code} — ${item.description}`
              : item.case_code,
            value: String(item.case_code_id),
          }))}
        />
      </div>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {courtType && !loadingDivisions && divisions.length === 0 && (
        <p className="text-sm text-amber-700">
          No divisions are configured for this court level.
        </p>
      )}
      {divisionId && !loadingCodes && codes.length === 0 && (
        <p className="text-sm text-amber-700">
          No case codes are configured for this division.
        </p>
      )}
    </div>
  )
}
