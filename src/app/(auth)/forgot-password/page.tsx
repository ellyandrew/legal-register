"use client"

import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/Toast"
import { useState } from "react"

import Image from "next/image"
import Link from "next/link"

import {
  Mail,
  ArrowLeft,
  ShieldCheck,
  Scale,
  Gavel,
  ArrowRight,
} from "lucide-react"

import Input from "@/components/forms/Input"
import OTPReset from "@/components/forms/OTPReset"

type UserFormType = {
  email: string
}

type FormErrors = Partial<Record<keyof UserFormType, string>>

export default function ForgotPasswordPage() {

  const router = useRouter()
  const toast = useToast()

  const [requesting, setRequesting] = useState(false)

  const [errors, setErrors] = useState<FormErrors>({})

  const [step, setStep] = useState<"form" | "verify">("form")

  const [registeredEmail, setRegisteredEmail] = useState("")

  const [form, setForm] = useState({
    email: "",
  })

  const handleChange = <K extends keyof UserFormType>(
    key: K,
    value: UserFormType[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validate = () => {

    const newErrors: FormErrors = {}

    const email = form.email.trim().toLowerCase()

    if (!email) {
      newErrors.email = "Email address is required"
    } else if (!email.endsWith("@kws.go.ke")) {
      newErrors.email = "Please use your official KWS email"
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  // SUBMIT
  const handleForgotPassword = async () => {

    if (requesting) return

    if (!validate()) return

    try {

      setRequesting(true)

      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to process request")
      }

      toast("Verification code sent successfully", "success")

      setRegisteredEmail(form.email.trim().toLowerCase())

      setStep("verify")

      setForm({
        email: "",
      })

      setErrors({})

    } catch (error: any) {

      console.error(error)

      toast(
        error.message || "Something went wrong",
        "error"
      )

    } finally {
      setRequesting(false)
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
              priority
              className="object-cover opacity-15"
            />

            <div className="absolute inset-0 bg-[#1f2a0c]/90" />

          </div>

          {/* TOP */}
          <div className="relative z-10 flex items-center gap-4">

            <Image
              src="/images/logos/white-logo.png"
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

              Secure Account Recovery

            </div>

            <h2 className="mt-8 text-5xl font-bold leading-tight tracking-tight">

              Password Recovery
              <br />
              & Verification

            </h2>

            <p className="mt-6 text-lg text-white/80 leading-relaxed">

              Securely recover access to the Legal & Litigation Management
              System using your official KWS email address and verification
              workflow.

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
                    Litigation Records Protection
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Secure access controls for sensitive legal case data.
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
                    Protected Legal Operations
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Account verification safeguards legal proceedings and
                    operational records.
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
                    Secure Verification Workflow
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Verification codes are sent only to authorized KWS
                    accounts.
                  </p>

                </div>

              </div>

            </div>

          </div>

          {/* BOTTOM */}
          <div className="relative z-10 border-t border-white/10 pt-6">

            <p className="text-sm text-white/70 leading-relaxed">

              Unauthorized access attempts are monitored and logged in
              accordance with KWS ICT security and legal data handling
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

            {/* FORM STEP */}
            {step === "form" ? (

              <div className="bg-white border border-[#e5e7eb] rounded-3xl shadow-2xl p-8 md:p-10">

                {/* HEADER */}
                <div>

                  <div className="inline-flex items-center gap-2 bg-[#eef2df] text-[#546512] px-3 py-1.5 rounded-full text-xs font-semibold">

                    Account Verification

                  </div>

                  <h2 className="mt-5 text-3xl font-bold text-[#1f2937]">

                    Forgot Password

                  </h2>

                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">

                    Enter your official KWS email address to receive a secure
                    password reset verification code.

                  </p>

                </div>

                {/* FORM */}
                <div className="mt-8 space-y-6">

                  <Input
                    type="email"
                    label="Work Email"
                    name="email"
                    value={form.email}
                    onChange={(e) =>
                      handleChange("email", e.target.value)
                    }
                    placeholder="name@kws.go.ke"
                    icon={Mail}
                    error={errors.email}
                  />

                  {/* BUTTON */}
                  <button
                    onClick={handleForgotPassword}
                    disabled={requesting}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#546512] text-white py-3.5 rounded-xl font-semibold tracking-wide hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                  >

                    {requesting ? (
                      "Sending verification code..."
                    ) : (
                      <>
                        Send Verification Code
                        <ArrowRight size={18} />
                      </>
                    )}

                  </button>

                </div>

                {/* FOOTER */}
                <div className="mt-8 pt-6 border-t border-[#f0f0f0]">

                  <p className="text-xs text-center text-gray-500 leading-relaxed">

                    If you do not receive a verification email, contact the
                    system administrator or ICT support desk.

                  </p>

                </div>

              </div>

            ) : (

              <OTPReset
                email={registeredEmail}
                onSuccess={(token) => {
                  router.push(`/reset-password/${token}`)
                }}
              />

            )}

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