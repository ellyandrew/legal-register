import { NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(req: any) {

  const token = await getToken({ req })
  const { pathname } = req.nextUrl

  // Not logged in
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  // Password sync
  const passwordSync = token.passwordSync

  if (passwordSync && pathname !== "/change-password") {
    return NextResponse.redirect(new URL("/change-password", req.url))
  }
  if (!passwordSync && pathname === "/change-password") {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  const roles: string[] = token.roles || []

  const isSuperAdmin = roles.includes("SUPER_ADMIN")
  const isHOD = roles.includes("HOD_LEGAL") || roles.includes("CASE_WORKFLOW_OFFICER") || roles.includes("CASE_RECORDS_OFFICER")
  const isRegional = roles.includes("REGIONAL_LEGAL_OFFICER")
  const isOfficer = roles.includes("LEGAL_OFFICER")
  const isClerk = roles.includes("LEGAL_CLERK")

  // Prevent accessing wrong sections
  if (pathname.startsWith("/manage")) {
    if (!isSuperAdmin) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }
  }

  if (pathname.startsWith("/register")) {
    if (!(isHOD || isRegional || isOfficer || isClerk || isSuperAdmin)) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/manage/:path*", "/register/:path*", "/dashboard/:path*", "/change-password"]
}