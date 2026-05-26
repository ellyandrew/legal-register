"use client"

import { useSession } from "next-auth/react"

export function useAuth() {

  const { data: session, status } = useSession()

  const roles = session?.user?.roles || []

  return {
    user: session?.user,
    username: session?.user?.username,
    roles,
    isSuperAdmin: roles.includes("SUPER_ADMIN"),
    isHOD: roles.includes("HOD_LEGAL"),
    isRegional: roles.includes("REGIONAL_LEGAL_OFFICER"),
    isOfficer: roles.includes("LEGAL_OFFICER"),
    isClerk: roles.includes("LEGAL_CLERK"),
    isAuthenticated: !!session,
    loading: status === "loading"
  }
}