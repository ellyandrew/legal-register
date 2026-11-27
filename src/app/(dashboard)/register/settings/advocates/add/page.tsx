"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import {
  ArrowLeft,
  Save,
  Scale,
  UserRound,
  Mail,
  Phone,
  Building2,
  MapPin,
  ShieldCheck,
  Briefcase,
} from "lucide-react"

import Input from "@/components/forms/Input"

import { useToast } from "@/components/ui/Toast"

type AdvocateFormType = {
  full_name: string
  law_firm: string
  email: string
  phone: string
  address: string
  is_external: boolean
  is_active: boolean
}

type FormErrors = Partial<Record<keyof AdvocateFormType | "region_ids", string>>
type RegionOption = { region_id: number; region_name: string }

const EMPTY_FORM: AdvocateFormType = {
  full_name: "",
  law_firm: "",
  email: "",
  phone: "",
  address: "",
  is_external: false,
  is_active: true,
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/

export default function CreateAdvocatePage() {

  const router = useRouter()
  const toast = useToast()
  const [creating, setCreating] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [form, setForm] = useState<AdvocateFormType>(EMPTY_FORM)
  const [regions, setRegions] = useState<RegionOption[]>([])
  const [selectedRegionIds, setSelectedRegionIds] = useState<number[]>([])
  const [regionsLoading, setRegionsLoading] = useState(false)
  const [regionError, setRegionError] = useState("")

  useEffect(() => {
    let cancelled = false

    const loadRegions = async () => {
      setRegionsLoading(true)

      try {
        const response = await fetch("/api/settings/advocates/regions")
        const data = await response.json()

        if (!cancelled) {
          setRegions(response.ok && data.success ? data.data : [])
          if (!response.ok) {
            setRegionError(data.message || "Failed to load regions")
          }
        }
      } catch {
        if (!cancelled) setRegionError("Failed to load regions")
      } finally {
        if (!cancelled) setRegionsLoading(false)
      }
    }

    void loadRegions()

    return () => {
      cancelled = true
    }
  }, [])

  const handleChange = (
    key: keyof AdvocateFormType,
    value: string | boolean
  ) => {

    setForm(prev => ({
      ...prev,
      [key]: value,
    }))

    setErrors(prev => ({
      ...prev,
      [key]: undefined,
    }))
  }

  const validate = () => {

    const newErrors: FormErrors = {}

    if (!form.full_name.trim()) {
      newErrors.full_name = "Full name is required"
    }

    if (!form.law_firm.trim()) {
      newErrors.law_firm = "Law firm is required"
    }

    if (!form.email.trim()) {
      newErrors.email = "Email address is required"
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address"
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else if (!PHONE_REGEX.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid phone number"
    }

    if (!form.is_external && selectedRegionIds.length === 0) {
      newErrors.region_ids = "Select at least one assigned region"
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  async function handleCreateAdvocate() {

    if (!validate()) return

    try {

      setCreating(true)

      const res = await fetch(
        "/api/settings/advocates/add",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: form.full_name.trim(),
            law_firm: form.law_firm.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            address: form.address.trim() || null,
            is_external: form.is_external,
            is_active: form.is_active,
            region_ids: selectedRegionIds,
          }),
        }
      )

      if (res.status === 401) {

        router.push("/login?session-expire=true")

        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to create advocate", "error")
        return
      }

      toast(
        data.message || "Advocate created successfully",
        "success"
      )

      setForm(EMPTY_FORM)
      setSelectedRegionIds([])

    } catch (error) {

      console.error(error)

      toast(
        "Failed to create advocate",
        "error"
      )

    } finally {

      setCreating(false)
    }
  }

  return (

    <div className="min-h-screen bg-[#f5f7f9]">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* HEADER */}
        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
            <div>
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#546512] transition mb-5 cursor-pointer"
              >
                <ArrowLeft size={16} />

                Back to advocates
              </button>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
                  <Scale
                    size={30}
                    className="text-[#546512]"
                  />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    Add Advocate
                  </h1>
                  <p className="text-gray-500 mt-2">
                    Register an advocate and their law firm so
                    they can be assigned to cases.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleCreateAdvocate}
                disabled={creating}
                className="h-11 px-5 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
              >
                <Save size={18} />
                {creating
                  ? "Saving..."
                  : "Save Advocate"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-8">

          {/* ADVOCATE DETAILS */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-200 bg-[#fafbf7]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#546512]/10 flex items-center justify-center">
                  <UserRound
                    size={20}
                    className="text-[#546512]"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Advocate Details
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Name and law firm of the advocate.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-6">

                <Input
                  label="Full Name"
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={(e) =>
                    handleChange(
                      "full_name",
                      e.target.value
                    )
                  }
                  error={errors.full_name}
                  placeholder="Enter full name"
                  icon={UserRound}
                />

                <Input
                  label="Law Firm"
                  type="text"
                  name="law_firm"
                  value={form.law_firm}
                  onChange={(e) =>
                    handleChange(
                      "law_firm",
                      e.target.value
                    )
                  }
                  error={errors.law_firm}
                  placeholder="e.g. Kamau & Associates Advocates"
                  icon={Building2}
                />

              </div>
            </div>
          </div>

          {/* CONTACT */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-200 bg-[#fafbf7]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Phone
                    size={20}
                    className="text-blue-700"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Contact Information
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    How to reach the advocate. Address is
                    optional.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={(e) =>
                    handleChange(
                      "email",
                      e.target.value
                    )
                  }
                  error={errors.email}
                  placeholder="advocate@firm.co.ke"
                  icon={Mail}
                />

                <Input
                  label="Phone Number"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={(e) =>
                    handleChange(
                      "phone",
                      e.target.value
                    )
                  }
                  error={errors.phone}
                  placeholder="+254 700 000 000"
                  icon={Phone}
                />

                <Input
                  label="Address"
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={(e) =>
                    handleChange(
                      "address",
                      e.target.value
                    )
                  }
                  error={errors.address}
                  placeholder="e.g. Rahimtulla Tower, Nairobi"
                  icon={MapPin}
                />

              </div>
            </div>
          </div>

          {/* ADVOCATE CONTROLS */}
          {!form.is_external && (
            <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
                  <MapPin size={20} className="text-blue-700" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Assigned Regions
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Select where this internal advocate can be assigned.
                  </p>
                </div>
              </div>

              {regionsLoading ? (
                <p className="text-sm text-gray-500">Loading regions...</p>
              ) : regionError ? (
                <p className="text-sm text-red-600">{regionError}</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {regions.map((region) => (
                    <label
                      key={region.region_id}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedRegionIds.includes(region.region_id)}
                        onChange={() => {
                          setSelectedRegionIds((current) =>
                            current.includes(region.region_id)
                              ? current.filter((id) => id !== region.region_id)
                              : [...current, region.region_id],
                          )
                          setErrors((current) => ({
                            ...current,
                            region_ids: undefined,
                          }))
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
                      />
                      <span className="text-sm text-gray-700">
                        {region.region_name}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {errors.region_ids && (
                <p className="mt-2 text-sm text-red-600">{errors.region_ids}</p>
              )}
              {!regionsLoading && !regionError && regions.length === 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  No regions available. Add a region before creating an internal advocate.
                </p>
              )}
            </div>
          )}

          {/* ADVOCATE CONTROLS */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center">
                <ShieldCheck
                  size={20}
                  className="text-emerald-700"
                />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Advocate Controls
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Set whether the advocate is external and
                  available for assignment.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-8">

              <label className="flex items-center gap-3 cursor-pointer">

                <input
                  type="checkbox"
                  checked={form.is_external}
                  onChange={(e) =>
                    handleChange(
                      "is_external",
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
                />

                <span className="flex items-center gap-2 text-sm text-gray-700">
                  <Briefcase size={16} className="text-gray-400" />
                  External Advocate
                </span>

              </label>

              <label className="flex items-center gap-3 cursor-pointer">

                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    handleChange(
                      "is_active",
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
                />

                <span className="text-sm text-gray-700">
                  Active Advocate
                </span>

              </label>

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}
