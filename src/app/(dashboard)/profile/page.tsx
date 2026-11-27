"use client"

import { useEffect, useState } from "react"
import { signOut } from "next-auth/react"
import Link from "next/link"

import {
  User,
  Mail,
  MapPin,
  Building2,
  Shield,
  Lock,
  Save,
  X,
  Pencil,
  Fingerprint,
} from "lucide-react"

import Input from "@/components/forms/Input"
import { useToast } from "@/components/ui/Toast"
import { useRouter } from "next/navigation"
import { isValidPassword } from "@/lib/validators/password"
import AdvocateProfileCard, {
  type AdvocateProfile,
} from "@/components/profile/AdvocateProfileCard"

type ProfileData = {
  full_name: string
  username: string
  email: string
  roles: string[]
  region: { region_name: string } | null
  station: { station_name: string } | null
  profile: AdvocateProfile | null
}

export default function ProfilePage() {

  const toast = useToast()
  const router = useRouter()

  const [userData, setUserData] = useState<ProfileData | null>(null)

  const [editPassword, setEditPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  const [password, setPassword] = useState({
    current: "",
    new: "",
    confirm: ""
  })

  const [errors, setErrors] = useState<any>({})

  useEffect(() => {
    fetchUser()
  }, [])

  async function fetchUser() {
    const res = await fetch("/api/profile/details")

    const data = await res.json()
    setUserData(data)
  }

  function handleChange(e: any) {
    setPassword(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))

    setErrors((prev: any) => ({
      ...prev,
      [e.target.name]: ""
    }))
  }

  function validate() {

    const err: any = {}

    if (!password.current) err.current = "Required"
    if (!password.new) err.new = "Required"

    if (password.new && !isValidPassword(password.new)) {
      err.new = "Weak password"
    }

    if (password.new !== password.confirm) {
      err.confirm = "Passwords do not match"
    }

    setErrors(err)

    return Object.keys(err).length === 0
  }

  // Change password
  async function updatePassword() {

    if (!validate()) return

    try {

      setSaving(true)

      const res = await fetch("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(password)
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error)

      toast("Password updated successfully", "success")

      await signOut({ callbackUrl: "/login" })

    } catch (err: any) {

      toast(err.message, "error")

    } finally {

      setSaving(false)

    }
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="w-12 h-12 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
            <User className="text-[#546512]" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              User Profile
            </h1>
            <p className="text-sm text-gray-500">
              Account & system identity information
            </p>
          </div>

        </div>

        <Link
          href="/dashboard"
          className="px-4 py-2 border rounded-xl text-[#546512] border-[#546512] hover:bg-[#546512] hover:text-white transition flex items-center gap-2"
        >
          <X size={16} />
          Close
        </Link>

      </div>

      {/* MAIN GRID */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* LEFT PROFILE CARD */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center">

          <div className="w-24 h-24 mx-auto rounded-2xl bg-[#f7f5e9] flex items-center justify-center mb-4">
            <User size={40} className="text-[#546512]" />
          </div>

          <h2 className="text-lg font-semibold text-gray-800">
            {userData?.full_name}
          </h2>

          <p className="text-sm text-gray-500">
            {userData?.username}
          </p>

          <div className="mt-4 text-xs text-gray-400 flex items-center justify-center gap-2">
            <Fingerprint size={14} />
            System Identity Verified
          </div>

        </div>

        {/* RIGHT PROFILE INFO */}
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2">

          {/* PERSONAL INFO */}
          <SectionTitle title="Personal Information" />

          <div className="grid md:grid-cols-2 gap-4">

            <Field label="Full Name" value={userData?.full_name} icon={User} />
            <Field label="Email" value={userData?.email} icon={Mail} />
            <Field label="Username" value={userData?.username} icon={User} />
            <Field
              label="Role"
              value={userData?.roles.map(formatRole).join(", ") || "System User"}
              icon={Shield}
            />

          </div>

          {/* LOCATION */}
          <SectionTitle title="Organizational Assignment" />

          <div className="grid md:grid-cols-2 gap-4">

            <Field
              label="Region & Station"
              value={
                userData?.region
                  ? `${userData.region.region_name} / ${userData.station?.station_name}`
                  : "Not Assigned"
              }
              icon={MapPin}
            />

            <Field
              label="Directorate Structure"
              value="Legal Department"
              icon={Building2}
            />

          </div>

          {/* SECURITY MODULE */}
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">

            <div className="flex items-center justify-between">

              <SectionTitle title="Security & Password" />

              <button
                onClick={() => setEditPassword(!editPassword)}
                className="text-[#546512] cursor-pointer"
              >
                {editPassword ? <X size={18} /> : <Pencil size={18} />}
              </button>

            </div>

            {!editPassword ? (

              <div className="mt-4 text-sm text-gray-500">
                Password is securely stored and encrypted.
              </div>

            ) : (

              <div className="mt-4 space-y-4">

                <Input
                  label="Current Password"
                  name="current"
                  type="password"
                  value={password.current}
                  onChange={handleChange}
                  error={errors.current}
                />

                <Input
                  label="New Password"
                  name="new"
                  type="password"
                  value={password.new}
                  onChange={handleChange}
                  error={errors.new}
                />

                <Input
                  label="Confirm Password"
                  name="confirm"
                  type="password"
                  value={password.confirm}
                  onChange={handleChange}
                  error={errors.confirm}
                />

                <button
                  onClick={updatePassword}
                  disabled={saving}
                  className="bg-[#546512] text-white px-4 py-2 rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <Save size={16} />
                  {saving ? "Updating..." : "Update Password"}
                </button>

              </div>

            )}

          </div>

        </div>

      </div>

      {userData?.roles.includes("LEGAL_OFFICER") && (
        <AdvocateProfileCard advocate={userData.profile} />
      )}
    </div>
  )
}

function formatRole(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

/* ================= REUSABLE UI ================= */

function Field({
  label,
  value,
  icon: Icon
}: {
  label: string
  value: string | undefined
  icon: typeof User
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">

      <Icon size={16} className="text-gray-500 mt-1" />

      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800">
          {value || "-"}
        </p>
      </div>

    </div>
  )
}

function SectionTitle({ title }: any) {
  return (
    <h3 className="text-sm font-semibold text-[#546512] uppercase tracking-wide">
      {title}
    </h3>
  )
}
