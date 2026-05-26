"use client"

import { useState, useEffect } from "react"
import { useToast } from "@/components/ui/Toast"

type Props = {
  email: string
  onSuccess?: (token: string) => void
}

function maskEmail(email: string) {
  const [name, domain] = email.split("@")

  if (!name || !domain) return email

  const visible = name.slice(0, 2) // show first 2 chars
  const masked = "*".repeat(Math.max(name.length - 2, 0))

  return `${visible}${masked}@${domain}`
}

export default function OTPReset({ email, onSuccess }: Props) {

  const toast = useToast()

  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""])
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [timer, setTimer] = useState(30)

  const isComplete = otp.every((digit) => digit !== "")

  // countdown timer
  useEffect(() => {
    if (timer === 0) return
    const interval = setInterval(() => setTimer((t) => t - 1), 1000)
    return () => clearInterval(interval)
  }, [timer])

  const handleChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // auto-focus next
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus()
    }

    // auto-focus previous on delete
    if (!value && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus()
    }
  }

  // paste full OTP support
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const paste = e.clipboardData.getData("text").slice(0, 6)
    if (!/^\d{6}$/.test(paste)) return

    const digits = paste.split("")
    setOtp(digits)
  }

  const handleVerify = async () => {
    if (!isComplete) return

    try {
      setVerifying(true)

      const code = otp.join("")

      const res = await fetch("/api/auth/verify-otp-reset", {
        method: "POST",
        body: JSON.stringify({ email, code }),
        headers: { "Content-Type": "application/json" }
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || "Verification failed")

      toast("Email verified successfully", "success")

      onSuccess?.(data.token)

    } catch {
      toast("Invalid or expired code", "error")
    } finally {
      setVerifying(false)
    }
  }

  const handleResend = async () => {
    try {
      setResending(true)
      setOtp(["", "", "", "", "", ""])

      await fetch("/api/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
        headers: { "Content-Type": "application/json" }
      })

      toast("Verification code sent", "success")
      setTimer(30)

    } catch {
      toast("Failed to resend code", "error")
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white border border-[#546512] rounded-xl p-8 text-center shadow-sm">

      <h2 className="text-xl font-bold text-[#546512] mb-2">
        Verify Your Email
      </h2>

      <p className="text-sm text-gray-600 mb-6">
        Enter the 6-digit code sent to <br />
        <span className="font-semibold">{maskEmail(email)}</span>
      </p>

      <div className="flex justify-center gap-3 mb-6">
        {otp.map((digit, i) => (
          <input
            key={i}
            id={`otp-${i}`}
            type="text"
            maxLength={1}
            value={digit}
            disabled={isComplete}
            onPaste={handlePaste}
            onChange={(e) => handleChange(e.target.value, i)}
            className="w-12 h-12 text-center border rounded-md text-lg focus:outline-[#546512] focus:ring-1 focus:ring-[#546512]"
          />
        ))}
      </div>

      <button
        onClick={handleVerify}
        disabled={!isComplete || verifying}
        className="w-full bg-[#546512] text-white py-2 rounded-md mb-4 disabled:opacity-60 cursor-pointer"
      >
        {verifying ? "Verifying..." : "Verify Code"}
      </button>

      <div className="text-sm">
        {timer > 0 ? (
          <p className="text-gray-500">
            Resend code in {timer}s
          </p>
        ) : (
          <button
            onClick={handleResend}
            disabled={resending}
            className="text-[#546512] hover:underline cursor-pointer"
          >
            {resending ? "Sending..." : "Resend Code"}
          </button>
        )}
      </div>

    </div>
  )
}