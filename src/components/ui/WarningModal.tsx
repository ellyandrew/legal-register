"use client"

import { useEffect } from "react"
import { useSessionTimeout } from "@/hooks/useSessionTimeout"
import { signOut, useSession } from "next-auth/react"

export default function SessionWarning() {

  const { warning, setWarning } = useSessionTimeout();
  const { status } = useSession();

  // reset warning after logging
  useEffect(() => {
    if (status === "authenticated") {
      setWarning(false)
    }
  }, [status, setWarning])

  if (!warning) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-white p-6 rounded-lg text-center space-y-4">

        <h2 className="font-semibold text-lg">
          Session Expiring Soon
        </h2>

        <p className="text-sm text-gray-500">
          You will be logged out due to inactivity.
        </p>

        <div className="flex gap-3 justify-center">

          <button
            onClick={() => setWarning(false)}
            className="px-4 py-2 bg-[#546512] text-white rounded cursor-pointer"
          >
            Stay Logged In
          </button>

          <button
            onClick={() => signOut({ callbackUrl: "/login?logout=true" })}
            className="px-4 py-2 bg-red-500 text-white rounded cursor-pointer"
          >
            Logout
          </button>

        </div>

      </div>

    </div>
  )
}