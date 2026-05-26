"use client"

import { signIn } from "next-auth/react"
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Mail,
  Lock,
  Scale,
  ShieldCheck,
  Gavel,
  ArrowRight,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

import Input from "@/components/forms/Input"
import { useToast } from "@/components/ui/Toast"

export default function LoginPage() {

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const router = useRouter()
  const searchParams = useSearchParams()
  const toast = useToast()

  const [errors, setErrors] = useState<{
    email?: string
    password?: string
  }>({})

  // LOGIN
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()

    if (loading) return

    const newErrors: typeof errors = {}

    if (!email.trim()) {
      newErrors.email = "Email address is required"
    } else if (!email.endsWith("@kws.go.ke")) {
      newErrors.email = "Valid KWS email is required"
    }

    if (!password.trim()) {
      newErrors.password = "Password is required"
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    try {

      setLoading(true)

      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      })

      if (res?.error) {
        toast("Invalid credentials", "error")
      } else {
        toast("Login successful", "success")
        router.push("/dashboard")
      }

    } catch (error) {
      toast("Something went wrong", "error")
    } finally {
      setLoading(false)
    }
  }

  // LOGOUT MESSAGE
  useEffect(() => {
    if (searchParams.get("logout") === "true") {
      toast("Logged out successfully", "success")
      router.replace("/login")
    }
  }, [searchParams, toast, router])

  // SESSION EXPIRED
  useEffect(() => {
    if (searchParams.get("session-expire") === "true") {
      toast("Session expired. Login again.", "error")
      router.replace("/login")
    }
  }, [searchParams, toast, router])

  return (
    <main className="min-h-screen bg-[#f5f4ed]">

      <section className="grid lg:grid-cols-2 min-h-screen">

        {/* LEFT PANEL */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#1f2a0c] text-white p-14">

          {/* BACKGROUND IMAGE */}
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
              Authorized Legal Operations Platform
            </div>

            <h2 className="mt-8 text-5xl font-bold leading-tight tracking-tight">
              Legal & Litigation
              <br />
              Management System
            </h2>

            <p className="mt-6 text-lg text-white/80 leading-relaxed">
              Centralized management of litigation matters, wildlife claims,
              hearings, legal reporting and legal operations across all KWS
              conservation areas and court stations.
            </p>

            {/* FEATURES */}
            <div className="mt-10 space-y-5">

              <div className="flex items-start gap-4">
                <Scale className="text-[#b7c48b] mt-1" size={20} />

                <div>
                  <h3 className="font-semibold">
                    Litigation Tracking
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Manage court cases, appeals and legal proceedings.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Gavel className="text-[#b7c48b] mt-1" size={20} />

                <div>
                  <h3 className="font-semibold">
                    Wildlife Claims Management
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Track compensation claims, court awards and KWS savings.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <ShieldCheck className="text-[#b7c48b] mt-1" size={20} />

                <div>
                  <h3 className="font-semibold">
                    Secure Role-Based Access
                  </h3>

                  <p className="text-sm text-white/70 mt-1">
                    Controlled access for legal officers and administrators.
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* BOTTOM */}
          <div className="relative z-10 border-t border-white/10 pt-6">

            <p className="text-sm text-white/70 leading-relaxed">
              Authorized users only. All activities within this system are
              monitored and logged. Unauthorized access is prohibited.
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
                width={56}
                height={56}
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

            {/* LOGIN CARD */}
            <div className="bg-white border border-[#e5e7eb] rounded-3xl shadow-2xl p-8 md:p-10">

              {/* HEADER */}
              <div>

                <div className="inline-flex items-center gap-2 bg-[#eef2df] text-[#546512] px-3 py-1.5 rounded-full text-xs font-semibold">
                  Secure Staff Access
                </div>

                <h2 className="mt-5 text-3xl font-bold text-[#1f2937]">
                  Welcome Back
                </h2>

                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  Sign in using your official KWS email address to access the
                  Legal & Litigation Management System.
                </p>

              </div>

              {/* FORM */}
              <form
                onSubmit={handleLogin}
                className="mt-8 space-y-6"
              >

                <Input
                  type="email"
                  label="Work Email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@kws.go.ke"
                  icon={Mail}
                  error={errors.email}
                />

                <Input
                  type="password"
                  label="Password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  icon={Lock}
                  error={errors.password}
                />

                {/* LINKS */}
                <div className="flex items-center justify-between gap-4">

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Need account access?
                    <br />
                    Contact system administrator.
                  </p>

                  <Link
                    href="/forgot-password"
                    className="text-sm text-[#546512] hover:underline whitespace-nowrap"
                  >
                    Forgot password?
                  </Link>

                </div>

                {/* BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#546512] text-white py-3.5 rounded-xl font-semibold tracking-wide hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    "Logging in..."
                  ) : (
                    <>
                      LogIn
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

              </form>

              {/* FOOTER */}
              <div className="mt-8 pt-6 border-t border-[#f0f0f0]">

                <p className="text-xs text-center text-gray-500 leading-relaxed">
                  By accessing this platform, you acknowledge compliance with
                  KWS ICT security and legal data handling policies.
                </p>

              </div>

            </div>

            {/* BACK HOME */}
            <div className="mt-6 text-center">

              <Link
                href="/"
                className="text-sm text-[#546512] hover:underline"
              >
                ← Return to homepage
              </Link>

            </div>

          </div>

        </div>

      </section>

    </main>
  )
}