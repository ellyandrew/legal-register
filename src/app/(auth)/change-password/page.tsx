"use client"

import { signOut } from "next-auth/react"
import { useState } from "react"

import Image from "next/image"
import Link from "next/link"

import {
  Lock,
  Save,
  ShieldCheck,
  Scale,
  Gavel,
  ArrowLeft,
} from "lucide-react"

import { useRouter } from "next/navigation"

import { useToast } from "@/components/ui/Toast"
import Input from "@/components/forms/Input"

export default function ChangePasswordPage() {

  const router = useRouter()
  const toast = useToast()

  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [errors, setErrors] = useState<any>({})

  // PASSWORD RULES
  const passwordChecks = {
    length: form.newPassword.length >= 8,
    upper: /[A-Z]/.test(form.newPassword),
    lower: /[a-z]/.test(form.newPassword),
    number: /[0-9]/.test(form.newPassword),
    special: /[^A-Za-z0-9]/.test(form.newPassword),
  }

  const isPasswordValid =
    Object.values(passwordChecks).every(Boolean)

  const handleChange = (key: string, value: string) => {

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }))

    setErrors((prev: any) => ({
      ...prev,
      [key]: undefined,
    }))
  }

  // VALIDATE
  const validate = () => {

    const newErrors: any = {}

    if (!form.currentPassword) {
      newErrors.currentPassword =
        "Current password is required"
    }

    if (!form.newPassword) {
      newErrors.newPassword =
        "New password is required"
    } else if (!isPasswordValid) {
      newErrors.newPassword =
        "Password does not meet security requirements"
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword =
        "Confirm your password"
    } else if (
      form.newPassword !== form.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match"
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  // SUBMIT
  const handleSubmit = async () => {

    if (!validate()) return

    try {

      setLoading(true)

      const res = await fetch(
        "/api/auth/change-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        toast(
          data.error || "Failed to update password",
          "error"
        )
        return
      }

      toast(
        "Password updated successfully",
        "success"
      )

      await signOut({ redirect: false })

      router.push("/login")

    } catch (error) {

      toast(
        "Something went wrong",
        "error"
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f4ed]">

      <section className="grid lg:grid-cols-2 min-h-screen">

        {/* LEFT PANEL */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#1f2a0c] text-white p-14">

          {/* BACKGROUND */}
          <div className="absolute inset-0">

            <Image
              src="/images/hero/kws-hero1.png"
              alt="KWS"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="w-auto h-14 object-cover opacity-15"
              priority
            />

            <div className="absolute inset-0 bg-[#1f2a0c]/90" />

          </div>

          {/* TOP */}
          <div className="relative z-10 flex items-center gap-4">

            <Image
              src="/images/logos/kws-logo.png"
              alt="KWS Logo"
              width={56}
              height={56}
              className="w-auto h-auto"
              priority
            />

            <div>

              <h1 className="text-xl font-bold">
                Kenya Wildlife Service
              </h1>

              <p className="text-sm text-white/70">
                Directorate of Legal Services
              </p>

            </div>

          </div>

          {/* CENTER */}
          <div className="relative z-10 max-w-xl">

            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 rounded-full px-4 py-2 text-sm backdrop-blur">

              <ShieldCheck size={16} />

              Account Security Enforcement

            </div>

            <h2 className="mt-8 text-5xl font-bold leading-tight tracking-tight">

              Secure Password
              <br />
              Update Required

            </h2>

            <p className="mt-6 text-lg text-white/80 leading-relaxed">

              Protect legal records, litigation data and secure
              access to the Legal & Litigation Management
              System by maintaining a compliant account password.

            </p>

            {/* FEATURES */}
            <div className="mt-10 space-y-5">

              <div className="flex items-start gap-4">

                <Scale
                  className="text-[#b7c48b] mt-1"
                  size={20}
                />

                <div>

                  <h3 className="font-semibold">
                    Legal Records Protection
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Password security protects confidential
                    litigation and legal case records.
                  </p>

                </div>

              </div>

              <div className="flex items-start gap-4">

                <Gavel
                  className="text-[#b7c48b] mt-1"
                  size={20}
                />

                <div>

                  <h3 className="font-semibold">
                    Compliance & Governance
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    User authentication complies with KWS ICT
                    and legal operations security standards.
                  </p>

                </div>

              </div>

              <div className="flex items-start gap-4">

                <ShieldCheck
                  className="text-[#b7c48b] mt-1"
                  size={20}
                />

                <div>

                  <h3 className="font-semibold">
                    Secure Authentication
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Strong passwords help prevent unauthorized
                    access to protected legal information.
                  </p>

                </div>

              </div>

            </div>

          </div>

          {/* BOTTOM */}
          <div className="relative z-10 border-t border-white/10 pt-6">

            <p className="text-sm text-white/70 leading-relaxed">

              All authentication activities are monitored and
              logged in accordance with KWS ICT security
              policies.

            </p>

          </div>

        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center p-6 md:p-10">

          <div className="w-full max-w-md">

            {/* MOBILE LOGO */}
            <div className="lg:hidden flex flex-col items-center mb-8">

              <Image
                src="/images/logos/kws-logo.png"
                alt="KWS Logo"
                width={70}
                height={70}
                className="mb-4 w-auto h-auto"
                priority
              />

              <h1 className="text-[#546512] font-bold text-xl text-center">
                Kenya Wildlife Service
              </h1>

              <p className="text-sm text-[#546512]/80 text-center mt-1">
                Directorate of Legal Services
              </p>

            </div>

            {/* CARD */}
            <div className="bg-white border border-[#e5e7eb] rounded-3xl shadow-2xl p-8 md:p-10">

              {/* HEADER */}
              <div>

                <div className="inline-flex items-center gap-2 bg-[#eef2df] text-[#546512] px-3 py-1.5 rounded-full text-xs font-semibold">

                  Password Security

                </div>

                <h2 className="mt-5 text-3xl font-bold text-[#1f2937]">

                  Update Account Password

                </h2>

                <p className="mt-2 text-sm text-gray-600 leading-relaxed">

                  To continue accessing the Legal &
                  Litigation Management System, you must
                  update your account password.

                </p>

              </div>

              {/* FORM */}
              <div className="mt-8 space-y-6">

                <Input
                  type="password"
                  name="currentPassword"
                  label="Current Password"
                  value={form.currentPassword}
                  onChange={(e) =>
                    handleChange(
                      "currentPassword",
                      e.target.value
                    )
                  }
                  icon={Lock}
                  error={errors.currentPassword}
                />

                {/* NEW PASSWORD */}
                <div>

                  <Input
                    type="password"
                    name="newPassword"
                    label="New Password"
                    value={form.newPassword}
                    onChange={(e) =>
                      handleChange(
                        "newPassword",
                        e.target.value
                      )
                    }
                    icon={Lock}
                    error={errors.newPassword}
                  />

                  {/* PASSWORD RULES */}
                  {form.newPassword && !isPasswordValid && (

                    <div className="mt-4 bg-[#f8f8f4] border border-[#e5e7eb] rounded-xl p-4">

                      <p className="text-xs font-semibold text-[#1f2937] mb-3">

                        Password Requirements

                      </p>

                      <ul className="space-y-2 text-xs">

                        <li
                          className={
                            passwordChecks.length
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          • Minimum 8 characters
                        </li>

                        <li
                          className={
                            passwordChecks.upper
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          • At least one uppercase letter
                        </li>

                        <li
                          className={
                            passwordChecks.lower
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          • At least one lowercase letter
                        </li>

                        <li
                          className={
                            passwordChecks.number
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          • At least one number
                        </li>

                        <li
                          className={
                            passwordChecks.special
                              ? "text-green-600"
                              : "text-red-500"
                          }
                        >
                          • At least one special character
                        </li>

                      </ul>

                    </div>

                  )}

                  {/* SUCCESS */}
                  {form.newPassword && isPasswordValid && (

                    <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">

                      <p className="text-sm text-green-700 font-medium">

                        Strong Password

                      </p>

                    </div>

                  )}

                </div>

                <Input
                  type="password"
                  name="confirmPassword"
                  label="Confirm Password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    handleChange(
                      "confirmPassword",
                      e.target.value
                    )
                  }
                  icon={Lock}
                  error={errors.confirmPassword}
                />

                {/* BUTTON */}
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#546512] text-white py-3.5 rounded-xl font-semibold tracking-wide hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                >

                  <Save size={18} />

                  {loading
                    ? "Updating password..."
                    : "Update Password"}

                </button>

              </div>

            </div>

            {/* BACK */}
            <div className="mt-6 text-center">

              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm text-[#546512] hover:underline"
              >

                <ArrowLeft size={16} />

                Return to Login

              </Link>

            </div>

          </div>

        </div>

      </section>

    </main>
  )
}