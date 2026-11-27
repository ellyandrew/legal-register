"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"

import {
  ArrowLeft,
  Save,
  ShieldCheck,
  Scale,
  Mail,
  IdCard,
  UserRound,
  MapPin,
  Building2,
  Briefcase,
  BadgeCheck,
  Phone,
  UserCog,
} from "lucide-react"

import RoleSelect from "@/components/forms/RoleSelect"
import LocationFilter from "@/components/forms/LocationFilter"
import Input from "@/components/forms/Input"

import { useToast } from "@/components/ui/Toast"

type UserFormType = {
  name: string
  email: string
  id_est: string
  role: string
  region: string
  station: string
  active: boolean
}

type FormErrors = Partial<Record<keyof UserFormType, string>>

export default function CreateLegalUserPage() {

  const router = useRouter()
  const toast = useToast()
  const [resetKey, setResetKey] = useState(0)
  const [creating, setCreating] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})

  const [form, setForm] = useState<UserFormType>({
    name: "",
    email: "",
    id_est: "",
    role: "",
    region: "",
    station: "",
    active: true,
  })

  const handleChange = (
    key: keyof UserFormType,
    value: any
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

    if (!form.name.trim()) {
      newErrors.name = "Full name is required"
    }

    if (!form.email.trim()) {
      newErrors.email = "Email address is required"
    }

    if (
      form.email &&
      !form.email.endsWith("@kws.go.ke")
    ) {
      newErrors.email = "Use official KWS email"
    }

    if (!form.id_est.trim()) {
      newErrors.id_est = "ID / EST Number is required"
    }

    if (!form.role) {
      newErrors.role = "Role is required"
    }

    if (!form.region) {
      newErrors.region = "Region is required"
    }

    if (!form.station) {
      newErrors.station = "Station is required"
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  async function handleCreateUser() {

    if (!validate()) return

    try {

      setCreating(true)

      const res = await fetch(
        "/api/settings/users/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      )

      if (res.status === 401) {

        router.push("/login?session-expire=true")

        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message, "error")
        return
      }

      toast(
        data.message || "Legal user created successfully",
        "success"
      )

      setForm({
        name: "",
        email: "",
        id_est: "",
        role: "",
        region: "",
        station: "",
        active: true,
      })

      setResetKey(prev => prev + 1)

    } catch (error) {

      console.error(error)

      toast(
        "Failed to create user",
        "error"
      )

    } finally {

      setCreating(false)
    }
  }

  return (

    <div className="min-h-screen bg-[#f5f7f9]">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
            <div>
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#546512] transition mb-5 cursor-pointer"
              >
                <ArrowLeft size={16} />

                Back to users
              </button>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
                  <UserCog
                    size={30}
                    className="text-[#546512]"
                  />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    Create Legal System User
                  </h1>
                  <p className="text-gray-500 mt-2">

                    Register legal officers, clerks,
                    advocates, regional counsel,
                    litigation coordinators and legal
                    administrators.

                  </p>

                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleCreateUser}
                disabled={creating}
                className="h-11 px-5 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
              >
                <Save size={18} />
                {creating
                  ? "Creating..."
                  : "Create User"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-8">

          {/* PERSONAL INFO */}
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
                    Personal Information
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Basic legal staff identity and
                    account information.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

                <Input
                  label="Full Name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={(e) =>
                    handleChange(
                      "name",
                      e.target.value
                    )
                  }
                  error={errors.name}
                  placeholder="Enter full name"
                  icon={UserRound}
                />

                <Input
                  label="Official Email"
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
                  placeholder="example@kws.go.ke"
                  icon={Mail}
                />

                <Input
                  label="ID / EST Number"
                  type="text"
                  name="id_est"
                  value={form.id_est}
                  onChange={(e) =>
                    handleChange(
                      "id_est",
                      e.target.value
                    )
                  }
                  error={errors.id_est}
                  placeholder="ID / EST Number"
                  icon={IdCard}
                />

              </div>
            </div>
          </div>

          {/* ROLE & LOCATION */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-200 bg-[#fafbf7]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Scale
                    size={20}
                    className="text-blue-700"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Legal Role & Assignment
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">

                    Assign operational role,
                    jurisdiction and reporting
                    structure.

                  </p>

                </div>

              </div>

            </div>

            <div className="p-8 space-y-8">

              <div className="grid xl:grid-cols-3 gap-6">

                <div>

                  <div className="flex items-center gap-2 mb-3">

                    <Briefcase
                      size={16}
                      className="text-[#546512]"
                    />

                    <p className="text-sm font-medium text-gray-700">

                      System Role

                    </p>

                  </div>

                  <RoleSelect
                    label=""
                    resetKey={resetKey}
                    onChange={(value) =>
                      handleChange(
                        "role",
                        value?.name?.toString() ?? ""
                      )
                    }
                  />

                </div>

                <div className="xl:col-span-2">
                  <div className="flex items-center gap-2 mb-3">

                    <MapPin
                      size={16}
                      className="text-[#546512]"
                    />

                    <p className="text-sm font-medium text-gray-700">
                      Region & Station Assignment
                    </p>

                  </div>

                  <LocationFilter
                    label=""
                    resetKey={resetKey}
                    onChange={(value) => {

                      setForm(prev => ({
                        ...prev,
                        region:
                          value?.region_id?.toString() ??
                          "",
                        station:
                          value?.station_id?.toString() ??
                          "",
                      }))
                    }}
                  />

                  {(errors.region || errors.station) && (
                    <p className="mt-2 text-sm text-red-600">
                      {errors.region || errors.station}
                    </p>
                  )}

                </div>
              </div>
            </div>
          </div>


          {/* ACCOUNT STATUS */}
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
                  Account Controls
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Manage account activation and
                  operational permissions.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-8">

              <label className="flex items-center gap-3">

                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    handleChange(
                      "active",
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
                />

                <span className="text-sm text-gray-700">

                  Active User Account

                </span>

              </label>

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}
