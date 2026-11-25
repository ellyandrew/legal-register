"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Building2, GitBranch, Gavel, Save } from "lucide-react"
import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"
import { useToast } from "@/components/ui/Toast"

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

export default function AddDivisionPage() {
  const router = useRouter()
  const toast = useToast()
  const [divisionName, setDivisionName] = useState("")
  const [courtType, setCourtType] = useState("")
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<{ division_name?: string; court_type?: string }>({})

  const createDivision = async () => {
    const nextErrors = {
      division_name: divisionName.trim() ? undefined : "Division name is required",
      court_type: courtType ? undefined : "Court type is required",
    }
    setErrors(nextErrors)
    if (nextErrors.division_name || nextErrors.court_type) return

    try {
      setSaving(true)
      const response = await fetch("/api/settings/divisions/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division_name: divisionName.trim(), court_type: courtType }),
      })
      const result = await response.json()
      if (response.status === 401) {
        router.push("/login?session-expire=true")
        return
      }
      if (!response.ok || !result.success) {
        toast(result.message || "Failed to create division", "error")
        return
      }
      toast(result.message || "Division created successfully", "success")
      router.push("/register/settings/divisions/list")
    } catch (error) {
      console.error(error)
      toast("Failed to create division", "error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7f9]">
      <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <button
                type="button"
                onClick={() => router.back()}
                className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#546512]"
              >
                <ArrowLeft size={16} />
                Back to divisions
              </button>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#546512]/10">
                  <GitBranch size={30} className="text-[#546512]" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">Add Division</h1>
                  <p className="mt-2 text-gray-500">Add a division under a court level.</p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={createDivision}
              disabled={saving}
              className="flex h-11 items-center gap-2 rounded-xl bg-[#546512] px-5 text-white hover:bg-[#43500e] disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Saving…" : "Save Division"}
            </button>
          </div>
        </div>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 bg-[#fafbf7] px-8 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#546512]/10">
                <Building2 size={20} className="text-[#546512]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Division Details</h2>
                <p className="mt-1 text-sm text-gray-500">Name and court level for this division.</p>
              </div>
            </div>
          </div>
          <div className="grid gap-6 p-8 md:grid-cols-2">
            <Input
              label="Division Name"
              name="division_name"
              value={divisionName}
              onChange={(event) => {
                setDivisionName(event.target.value)
                setErrors((current) => ({ ...current, division_name: undefined }))
              }}
              error={errors.division_name}
              placeholder="e.g. Civil Division"
              icon={GitBranch}
            />
            <Select
              icon={Gavel}
              label="Court Type"
              name="court_type"
              value={courtType}
              onChange={(event) => {
                setCourtType(event.target.value)
                setErrors((current) => ({ ...current, court_type: undefined }))
              }}
              options={COURT_TYPES.map((type) => ({ label: type, value: type }))}
              error={errors.court_type}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
