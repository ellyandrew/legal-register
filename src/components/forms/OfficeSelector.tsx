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
  value?: string
  onChange: (value: string) => void
}

export default function OfficeSelector({ label, value, onChange }: Props) {

  const [directorates, setDirectorates] = useState<Directorate[]>([])
  const [divisions, setDivisions] = useState<Division[]>([])
  const [departments, setDepartments] = useState<Department[]>([])

  const [directorate, setDirectorate] = useState("")
  const [division, setDivision] = useState("")
  const [department, setDepartment] = useState("")

  // Load directorates
  useEffect(() => {
    fetch("/api/organization/directorates")
      .then(res => res.json())
      .then((data: Directorate[]) => {

        setDirectorates(data)

        // Auto select if only one directorate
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

        // Reset downstream values
        setDivision("")
        setDepartment("")
        setDepartments([])

        // Auto select if only one division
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

        // Reset department
        setDepartment("")

        // Auto select if only one department
        if (data.length === 1) {
          setDepartment(String(data[0].department_id))
        }
      })

  }, [division])

  // Build final tag value
  useEffect(() => {
    if (!directorate || !division || !department) {
      onChange("") // clear if incomplete
      return
    }

    const d = directorates.find(d => d.directorate_id === Number(directorate))
    const v = divisions.find(v => v.division_id === Number(division))
    const dep = departments.find(dep => dep.department_id === Number(department))

    const tag = `${d?.directorate_name} / ${v?.division_name} / ${dep?.department_name}`

    onChange(tag)

  }, [directorate, division, department])

  return (
    <div className="space-y-3">

      <label className="text-sm font-medium">{label}</label>

      <div className="grid md:grid-cols-3 gap-3">

        <Select
          label="Directorate"
          name="directorate"
          value={directorate}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setDirectorate(e.target.value)
          }
          options={directorates.map(d => ({
            label: d.directorate_name,
            value: String(d.directorate_id)
          }))}
        />

        <Select
          label="Division"
          name="division"
          value={division}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setDivision(e.target.value)
          }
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
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setDepartment(e.target.value)
          }
          options={departments.map(d => ({
            label: d.department_name,
            value: String(d.department_id)
          }))}
          disabled={!division}
        />

      </div>

      {/* Tag Preview */}
      {value && (
        <div className="bg-[#f4f6ea] border border-[#dbe3b0] text-[#546512] text-sm px-3 py-2 rounded-md">
          {value}
        </div>
      )}

    </div>
  )
}