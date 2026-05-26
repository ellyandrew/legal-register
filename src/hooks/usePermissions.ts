"use client"

import { useSession } from "next-auth/react"

export function usePermissions() {
  const { data: session, status } = useSession()

  const permissions = session?.user?.permissions || []

  const can = (perm: string | string[]) => {
    if (!permissions.length) return false

    if (Array.isArray(perm)) {
      return perm.some(p => permissions.includes(p))
    }

    return permissions.includes(perm)
  }

  return {
    permissions,
    can,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated"
  }
}