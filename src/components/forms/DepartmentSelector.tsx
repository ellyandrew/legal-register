"use client"

import { useEffect, useState } from "react"
import Select from "@/components/forms/Select"

type Directorate = {
  directorate_id: number
  directorate_name: string
}

type Division = {
  division_id: number
  division_name: string
}

type Department = {
  department_id: number
  department_name: string
}

type Props = {
  label: string
  resetKey?: number
  onChange: (value: {
    directorate_id: number
    division_id: number
    department_id: number
  } | null) => void

  initialDirectorateId?: number
  initialDivisionId?: number
  initialDepartmentId?: number
}

export default function DepartmentSelector({ label, resetKey, onChange, initialDirectorateId, initialDivisionId, initialDepartmentId }: Props) {

  const [directorates, setDirectorates] = useState<Directorate[]>([])
  const [divisions, setDivisions] = useState<Division[]>([])
  const [departments, setDepartments] = useState<Department[]>([])

  const [directorate, setDirectorate] = useState("")
  const [division, setDivision] = useState("")
  const [department, setDepartment] = useState("")

  useEffect(() => {
    if (initialDirectorateId) {
      setDirectorate(String(initialDirectorateId))
    }
  }, [initialDirectorateId])

  useEffect(() => {
    if (initialDivisionId) {
      setDivision(String(initialDivisionId))
    }
  }, [initialDivisionId])

  useEffect(() => {
    if (initialDepartmentId) {
      setDepartment(String(initialDepartmentId))
    }
  }, [initialDepartmentId])

  // Load directorates
  useEffect(() => {
    fetch("/api/organization/directorates")
      .then(res => res.json())
      .then((data: Directorate[]) => {
        setDirectorates(data)

        if (data.length === 1) {
          setDirectorate(String(data[0].directorate_id))
        }
      })
  }, [])

  // Load divisions when directorate changes
  useEffect(() => {
    if (!directorate) {
      setDivisions([])
      setDivision("")
      setDepartments([])
      setDepartment("")
      return
    }

    fetch(`/api/organization/divisions?directorate=${directorate}`)
      .then(res => res.json())
      .then((data: Division[]) => {
        setDivisions(data)

        // reset downstream
        setDivision("")
        setDepartment("")
        setDepartments([])

        if (data.length === 1) {
          setDivision(String(data[0].division_id))
        }
      })
  }, [directorate])

  // Load departments when division changes
  useEffect(() => {
    if (!division) {
      setDepartments([])
      setDepartment("")
      return
    }

    fetch(`/api/organization/departments?division=${division}`)
      .then(res => res.json())
      .then((data: Department[]) => {
        setDepartments(data)

        setDepartment("")

        if (data.length === 1) {
          setDepartment(String(data[0].department_id))
        }
      })
  }, [division])

  // Emit ONLY when complete
  useEffect(() => {
    if (!directorate || !division || !department) {
      onChange(null)
      return
    }

    onChange({
      directorate_id: Number(directorate),
      division_id: Number(division),
      department_id: Number(department)
    })
  }, [directorate, division, department])

  useEffect(() => {
    setDirectorate("")
    setDivision("")
    setDepartment("")
  }, [resetKey])

  return (
    <div className="space-y-3">

      <label className="text-sm font-medium">{label}</label>

      <div className="grid md:grid-cols-3 gap-3">

        <Select
          label="Directorate"
          name="directorate"
          value={directorate}
          onChange={(e) => setDirectorate(e.target.value)}
          options={directorates.map(d => ({
            label: d.directorate_name,
            value: String(d.directorate_id)
          }))}
        />

        <Select
          label="Division"
          name="division"
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          options={divisions.map(d => ({
            label: d.division_name,
            value: String(d.division_id)
          }))}
          disabled={!directorate}
        />

        <Select
          label="Department"
          name="department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          options={departments.map(d => ({
            label: d.department_name,
            value: String(d.department_id)
          }))}
          disabled={!division}
        />

      </div>

    </div>
  )
}