"use client"

import { useEffect, useState } from "react"
import { signOut } from "next-auth/react"

export function useSessionTimeout(timeout = 15 * 60 * 1000) {

  const [warning, setWarning] = useState(false)

  useEffect(() => {

    let timer: NodeJS.Timeout
    let warningTimer: NodeJS.Timeout

    const resetTimer = () => {

      clearTimeout(timer)
      clearTimeout(warningTimer)

      // Show warning 1 min before logout
      warningTimer = setTimeout(() => {
        setWarning(true)
      }, timeout - 60000)

      timer = setTimeout(() => {
        signOut({ callbackUrl: "/login?session-expire=true" });
      }, timeout)
    }

    const events = ["mousemove", "keydown", "click"]

    events.forEach(e => window.addEventListener(e, resetTimer))

    resetTimer()

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer))
      clearTimeout(timer)
      clearTimeout(warningTimer)
    }

  }, [timeout])

  return { warning, setWarning }
}