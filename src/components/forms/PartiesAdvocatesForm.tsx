"use client"

import {
  Plus,
  Trash2,
  Users,
  BriefcaseBusiness,
} from "lucide-react"

type Props = {
  plaintiffs: string[]
  defendants: string[]
  plaintiffAdvocates: string[]
  defendantAdvocates: string[]

  errors?: {
    plaintiffs?: string
    defendants?: string
    plaintiffAdvocates?: string
    defendantAdvocates?: string
  }
  
  onChange: (
    field:
      | "plaintiffs"
      | "defendants"
      | "plaintiffAdvocates"
      | "defendantAdvocates",
    value: string[]
  ) => void
}

export default function PartiesAdvocatesForm({
  plaintiffs,
  defendants,
  plaintiffAdvocates,
  defendantAdvocates,
  onChange,
}: Props) {

  // ADD FIELD
  const addField = (
    field:
      | "plaintiffs"
      | "defendants"
      | "plaintiffAdvocates"
      | "defendantAdvocates"
  ) => {

    let current: string[] = []

    switch (field) {
      case "plaintiffs":
        current = plaintiffs
        break

      case "defendants":
        current = defendants
        break

      case "plaintiffAdvocates":
        current = plaintiffAdvocates
        break

      case "defendantAdvocates":
        current = defendantAdvocates
        break
    }

    onChange(field, [...current, ""])
  }

  // UPDATE FIELD
  const updateField = (
    field:
      | "plaintiffs"
      | "defendants"
      | "plaintiffAdvocates"
      | "defendantAdvocates",
    index: number,
    value: string
  ) => {

    let current: string[] = []

    switch (field) {
      case "plaintiffs":
        current = plaintiffs
        break

      case "defendants":
        current = defendants
        break

      case "plaintiffAdvocates":
        current = plaintiffAdvocates
        break

      case "defendantAdvocates":
        current = defendantAdvocates
        break
    }

    const updated = [...current]

    updated[index] = value

    onChange(field, updated)
  }

  // REMOVE FIELD
  const removeField = (
    field:
      | "plaintiffs"
      | "defendants"
      | "plaintiffAdvocates"
      | "defendantAdvocates",
    index: number
  ) => {

    let current: string[] = []

    switch (field) {
      case "plaintiffs":
        current = plaintiffs
        break

      case "defendants":
        current = defendants
        break

      case "plaintiffAdvocates":
        current = plaintiffAdvocates
        break

      case "defendantAdvocates":
        current = defendantAdvocates
        break
    }

    if (current.length === 1) return

    const updated = current.filter((_, i) => i !== index)

    onChange(field, updated)
  }

  // REUSABLE SECTION
  const renderGroup = (
    title: string,
    icon: any,
    field:
      | "plaintiffs"
      | "defendants"
      | "plaintiffAdvocates"
      | "defendantAdvocates",
    values: string[],
    placeholder: string,
    buttonLabel: string,
    color: string
  ) => {

    const Icon = icon

    return (
      <div className="border border-[#e5e7eb] rounded-2xl overflow-hidden bg-white">

        {/* HEADER */}
        <div className={`px-5 py-4 border-b ${color}`}>
          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
                <Icon size={18} className="text-[#1f2937]" />
              </div>

              <div>
                <h3 className="font-semibold text-[#1f2937]">
                  {title}
                </h3>

                <p className="text-xs text-gray-600 mt-1">
                  {values.length} record(s)
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={() => addField(field)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#546512] text-white text-sm font-medium hover:bg-[#46530f] transition cursor-pointer"
            >
              <Plus size={16} />
              {buttonLabel}
            </button>

          </div>
        </div>

        {/* BODY */}
        <div className="p-5 space-y-3">

          {values.map((value, index) => (

            <div
              key={index}
              className="flex items-center gap-3"
            >

              <div className="flex-1 relative">

                <input
                  type="text"
                  value={value}
                  onChange={(e) =>
                    updateField(field, index, e.target.value)
                  }
                  placeholder={placeholder}
                  className="w-full h-12 rounded-xl border border-[#d1d5db] px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#546512]"
                />

              </div>

              <button
                type="button"
                onClick={() => removeField(field, index)}
                disabled={values.length === 1}
                className="w-11 h-11 rounded-xl border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Trash2 size={17} />
              </button>

            </div>

          ))}

        </div>

      </div>
    )
  }

  return (
    <div className="grid xl:grid-cols-2 gap-6">

      {renderGroup(
        "Plaintiffs",
        Users,
        "plaintiffs",
        plaintiffs,
        "Enter plaintiff name",
        "Add Plaintiff",
        "bg-blue-50"
      )}

      {renderGroup(
        "Defendants",
        Users,
        "defendants",
        defendants,
        "Enter defendant name",
        "Add Defendant",
        "bg-red-50"
      )}

      {renderGroup(
        "Plaintiff Advocates",
        BriefcaseBusiness,
        "plaintiffAdvocates",
        plaintiffAdvocates,
        "Enter advocate / law firm",
        "Add Advocate",
        "bg-emerald-50"
      )}

      {renderGroup(
        "Defendant Advocates",
        BriefcaseBusiness,
        "defendantAdvocates",
        defendantAdvocates,
        "Enter advocate / law firm",
        "Add Advocate",
        "bg-amber-50"
      )}

    </div>
  )
}