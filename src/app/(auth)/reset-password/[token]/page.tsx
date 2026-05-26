"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import Image from "next/image"
import Link from "next/link"

import {
  Lock,
  Save,
  ShieldCheck,
  Scale,
  Gavel,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react"

import { useToast } from "@/components/ui/Toast"
import Input from "@/components/forms/Input"

export default function ResetPasswordPage() {

  const params = useParams()
  const token = params?.token as string

  const router = useRouter()
  const toast = useToast()

  const [loading, setLoading] = useState(false)

  const [success, setSuccess] = useState(false)

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  })

  const [errors, setErrors] = useState<any>({})

  // PASSWORD CHECKS
  const passwordChecks = {
    length: form.newPassword.length >= 8,
    upper: /[A-Z]/.test(form.newPassword),
    lower: /[a-z]/.test(form.newPassword),
    number: /[0-9]/.test(form.newPassword),
    special: /[^A-Za-z0-9]/.test(form.newPassword),
  }

  const isPasswordValid =
    Object.values(passwordChecks).every(Boolean)

  // HANDLE CHANGE
  const handleChange = (
    key: string,
    value: string
  ) => {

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
        "/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            newPassword: form.newPassword,
          }),
        }
      )

      const data = await res.json()

      if (res.status === 400) {

        toast(
          data.error || "Reset link expired",
          "error"
        )

        router.push("/forgot-password")

        return
      }

      if (!res.ok) {

        toast(
          data.error || "Failed to reset password",
          "error"
        )

        return
      }

      setSuccess(true)

      toast(
        "Password reset successful",
        "success"
      )

      setTimeout(() => {
        router.push("/login")
      }, 2500)

    } catch (error) {

      toast(
        "Something went wrong",
        "error"
      )

    } finally {
      setLoading(false)
    }
  }

  // INVALID TOKEN
  useEffect(() => {

    if (!token) {
      router.push("/forgot-password")
    }

  }, [token, router])

  return (
    <main className="min-h-screen bg-[#f5f4ed]">

      <section className="grid lg:grid-cols-2 min-h-screen">

        {/* LEFT PANEL */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#1f2a0c] text-white p-14">

          {/* BACKGROUND */}
          <div className="absolute inset-0">

            <Image
              src="/images/hero/kws-hero.png"
              alt="KWS"
              fill
              priority
              className="object-cover opacity-15"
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
              className="w-14 h-14"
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

              Secure Credential Recovery

            </div>

            <h2 className="mt-8 text-5xl font-bold leading-tight tracking-tight">

              Reset Your
              <br />
              Account Password

            </h2>

            <p className="mt-6 text-lg text-white/80 leading-relaxed">

              Restore secure access to the Legal &
              Litigation Management System by creating
              a strong account password compliant with
              KWS ICT security standards.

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
                    Secure credentials help safeguard
                    confidential litigation and legal
                    operations data.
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
                    Secure Legal Operations
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Authentication controls protect
                    access to active case files and
                    legal proceedings.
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
                    Identity Verification
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Password reset workflows are
                    verified and securely monitored.
                  </p>

                </div>

              </div>

            </div>

          </div>

          {/* BOTTOM */}
          <div className="relative z-10 border-t border-white/10 pt-6">

            <p className="text-sm text-white/70 leading-relaxed">

              All password reset activities are logged
              and monitored under KWS ICT security and
              legal information governance policies.

            </p>

          </div>

        </div>

        {/* RIGHT PANEL */}
        <div className="flex items-center justify-center p-6 md:p-10">

          <div className="w-full max-w-md">

            {/* MOBILE HEADER */}
            <div className="lg:hidden flex flex-col items-center mb-8">

              <Image
                src="/images/logos/kws-logo.png"
                alt="KWS Logo"
                width={70}
                height={70}
                className="mb-4"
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

              {!success ? (

                <>
                  {/* HEADER */}
                  <div>

                    <div className="inline-flex items-center gap-2 bg-[#eef2df] text-[#546512] px-3 py-1.5 rounded-full text-xs font-semibold">

                      Password Recovery

                    </div>

                    <h2 className="mt-5 text-3xl font-bold text-[#1f2937]">

                      Secure Password Reset

                    </h2>

                    <p className="mt-2 text-sm text-gray-600 leading-relaxed">

                      Create a strong password to restore
                      secure access to the Legal &
                      Litigation Management System.

                    </p>

                  </div>

                  {/* FORM */}
                  <div className="mt-8 space-y-6">

                    {/* PASSWORD */}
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

                      {/* RULES */}
                      {form.newPassword && (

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

                      {/* VALID */}
                      {form.newPassword &&
                        isPasswordValid && (

                          <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">

                            <p className="text-sm text-green-700 font-medium">

                              Password meets KWS security requirements.

                            </p>

                          </div>

                        )}

                    </div>

                    {/* CONFIRM */}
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
                        ? "Resetting password..."
                        : "Complete Password Reset"}

                    </button>

                  </div>

                  {/* FOOTER */}
                  <div className="mt-8 pt-6 border-t border-[#f0f0f0]">

                    <p className="text-xs text-center text-gray-500 leading-relaxed">

                      Passwords are encrypted before
                      storage and managed according to
                      KWS ICT security policies.

                    </p>

                  </div>
                </>

              ) : (

                <div className="text-center py-6">

                  <div className="flex justify-center">

                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">

                      <CheckCircle2
                        className="text-green-600"
                        size={40}
                      />

                    </div>

                  </div>

                  <h2 className="mt-6 text-3xl font-bold text-[#1f2937]">

                    Password Reset Successful

                  </h2>

                  <p className="mt-3 text-sm text-gray-600 leading-relaxed">

                    Your password has been updated
                    successfully. Redirecting to secure
                    login...

                  </p>

                </div>

              )}

            </div>

            {/* BACK */}
            {!success && (
              <div className="mt-6 text-center">

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-sm text-[#546512] hover:underline"
                >

                  <ArrowLeft size={16} />

                  Return to Login

                </Link>

              </div>
            )}

          </div>

        </div>

      </section>

    </main>
  )
}