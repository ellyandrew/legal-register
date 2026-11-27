"use client"

import { useAuth } from "@/hooks/useAuth"
import { signOut } from "next-auth/react"
import { usePathname } from "next/navigation"

import Image from "next/image"
import Link from "next/link"

import {
  LayoutDashboard,
  Scale,
  CalendarClock,
  FolderOpen,
  FileText,
  Users,
  Settings,
  Shield,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronRight,
  UserCircle2,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import {
  useEffect,
  useRef,
  useState,
} from "react"

import SessionWarning from "@/components/ui/WarningModal"

type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {

  const pathname = usePathname()

  const {
    user,
    roles,
  } = useAuth()

  const [sidebarOpen, setSidebarOpen] =
    useState(false)

  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false)

  const [profileOpen, setProfileOpen] =
    useState(false)

  const profileRef =
    useRef<HTMLDivElement | null>(null)

  const sidebarRef =
    useRef<HTMLDivElement | null>(null)

  const isSuperAdmin = roles.includes("SUPER_ADMIN")

  const isLegalTeam = [
  "HOD_LEGAL",
  "REGIONAL_LEGAL_OFFICER",
  "LEGAL_OFFICER",
  "CASE_RECORDS_OFFICER",
  "CASE_WORKFLOW_OFFICER",
  "LEGAL_CLERK",
].some(role => roles.includes(role))

  // NAVIGATION
  const dashboardNav: NavItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    }
  ]
  const mainNav: NavItem[] = [
    {
      label: "Active Cases",
      href: "/register/cases/list",
      icon: Scale,
    },
    {
      label: "Activities",
      href: "/register/activities",
      icon: CalendarClock,
    },
    {
      label: "Litigation Register",
      href: "/register/litigation/register",
      icon: FolderOpen,
    },
  ]

  const reportNav: NavItem[] = [
    {
      label: "Reports",
      href: "/register/reports/details",
      icon: FileText,
    },
  ]

  const adminNav: NavItem[] = [
    {
      label: "Users",
      href: "/register/settings/users/list",
      icon: Users,
    },
    {
      label: "Audit Logs",
      href: "/register/audit-logs/details",
      icon: Shield,
    },
    {
      label: "Settings",
      href: "/register/settings/details",
      icon: Settings,
    },
  ]

  // CLOSE MENUS
  useEffect(() => {

    const handleClickOutside = (
      event: MouseEvent
    ) => {

      const target = event.target as Node

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false)
      }

      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(target)
      ) {
        setSidebarOpen(false)
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    )

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      )
    }

  }, [])

  // LOGOUT
  const handleLogout = () => {

    signOut({
      callbackUrl: "/login?logout=true",
    })
  }

  // BREADCRUMB
  const breadcrumbs = pathname
    .split("/")
    .filter(Boolean)

  return (
    <div className="min-h-screen bg-[#f5f7fa]">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" />
      )}

      {/* SIDEBAR */}
      <aside
        ref={sidebarRef}
        className={`fixed top-0 left-0 z-50 h-screen bg-[#1d2810] border-r border-white/10 text-white transition-all duration-300
        ${sidebarCollapsed
            ? "w-24"
            : "w-72"
          }
        ${sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
          }`}
      >

        <div className="flex flex-col h-full">

          {/* TOP */}
          <div
            className={`h-20 border-b border-white/10 flex items-center
            ${sidebarCollapsed
                ? "justify-center"
                : "justify-between px-5"
              }`}
          >

            {!sidebarCollapsed && (

              <div className="flex items-center gap-3">

                <Image
                  src="/images/logos/white-logo.png"
                  alt="KWS"
                  width={46}
                  height={46}
                  priority
                  className="w-auto h-10"
                />

                <div>
                  <p className="text-xs text-white/60 mt-1">
                    Legal & Litigation System
                  </p>
                </div>
              </div>
            )}

            {/* COLLAPSE */}
            <button
              onClick={() =>
                setSidebarCollapsed(!sidebarCollapsed)
              }
              className="hidden lg:flex w-10 h-10 items-center justify-center rounded-xl hover:bg-white/10 transition cursor-pointer"
            >

              {sidebarCollapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}

            </button>

          </div>

          {/* NAVIGATION */}
          <div
            className={`flex-1 py-6
            ${sidebarCollapsed
                ? "px-2 overflow-hidden"
                : "px-4 overflow-y-auto"
              }`}
          >
            <SidebarSection
              title="Dashboard"
              items={dashboardNav}
              pathname={pathname}
              collapsed={sidebarCollapsed}
            />
          {isLegalTeam && (
            <SidebarSection
              title="Main"
              items={mainNav}
              pathname={pathname}
              collapsed={sidebarCollapsed}
            />
          )}

            <SidebarSection
              title="Reports"
              items={reportNav}
              pathname={pathname}
              collapsed={sidebarCollapsed}
            />

            {isSuperAdmin && (
              <SidebarSection
                title="Administration"
                items={adminNav}
                pathname={pathname}
                collapsed={sidebarCollapsed}
              />
            )}

          </div>

          {/* FOOTER */}
          <div className="border-t border-white/10 p-4">

            <button
              onClick={handleLogout}
              title="Logout"
              className={`w-full flex items-center rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 transition-all cursor-pointer
              ${sidebarCollapsed
                  ? "justify-center h-12"
                  : "justify-center gap-2 py-3"
                }`}
            >

              <LogOut size={18} />

              {!sidebarCollapsed && (
                <span className="text-sm font-medium">
                  Logout
                </span>
              )}

            </button>

          </div>

        </div>

      </aside>

      {/* MAIN AREA */}
      <div
        className={`transition-all duration-300
        ${sidebarCollapsed
            ? "lg:ml-24"
            : "lg:ml-72"
          }`}
      >

        {/* HEADER */}
        <header className="sticky top-0 z-30 h-20 bg-white/90 backdrop-blur border-b border-[#e5e7eb]">

          <div className="h-full px-6 flex items-center justify-between">

            {/* LEFT */}
            <div className="flex items-center gap-4">

              {/* MOBILE MENU */}
              <button
                onClick={() =>
                  setSidebarOpen(!sidebarOpen)
                }
                className="lg:hidden w-11 h-11 rounded-xl border border-[#e5e7eb] flex items-center justify-center"
              >

                {sidebarOpen ? (
                  <X size={20} />
                ) : (
                  <Menu size={20} />
                )}

              </button>

              {/* TITLE */}
              <div>

                <h1 className="text-xl font-bold text-[#1f2937]">
                  Legal & Litigation Management
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                  Directorate of Legal Services
                </p>

              </div>

            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-4">

              {/* NOTIFICATION */}
              <button className="relative w-11 h-11 rounded-xl border border-[#e5e7eb] flex items-center justify-center hover:bg-[#f9fafb] transition">

                <Bell size={20} />

                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />

              </button>

              {/* PROFILE */}
              <div
                ref={profileRef}
                className="relative"
              >

                <button
                  onClick={() =>
                    setProfileOpen(!profileOpen)
                  }
                  className="flex items-center gap-3 border border-[#e5e7eb] rounded-2xl px-3 py-2 hover:bg-[#f9fafb] transition cursor-pointer"
                >

                  <div className="w-10 h-10 rounded-full bg-[#eef2df] flex items-center justify-center">

                    <UserCircle2
                      size={22}
                      className="text-[#546512]"
                    />

                  </div>

                  <div className="hidden md:block text-left">

                    <p className="text-sm font-semibold uppercase text-[#1f2937]">

                      {user?.username}

                    </p>

                    <p className="text-xs text-gray-500">

                      Legal Officer

                    </p>

                  </div>

                </button>

                {/* DROPDOWN */}
                {profileOpen && (

                  <div className="absolute right-0 mt-3 w-64 bg-white border border-[#e5e7eb] rounded-2xl shadow-xl overflow-hidden">

                    <div className="px-5 py-4 border-b border-[#f0f0f0]">

                      <p className="font-semibold uppercase text-[#1f2937]">

                        {user?.username}

                      </p>

                      <p className="text-sm text-gray-500 mt-1">

                        Directorate of Legal Services

                      </p>

                    </div>

                    <div className="p-2">

                      <Link
                        href="/profile"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#f5f6f8] transition"
                      >

                        <UserCircle2 size={18} />

                        My Profile

                      </Link>

                      <Link
                        href="/register/settings/details"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#f5f6f8] transition"
                      >

                        <Settings size={18} />

                        Account Settings

                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >

                        <LogOut size={18} />

                        Logout

                      </button>

                    </div>

                  </div>

                )}

              </div>

            </div>

          </div>

        </header>

        {/* PAGE */}
        <main className="p-6 md:p-8">

          {/* BREADCRUMB */}
          <div className="mb-6 flex items-center gap-2 flex-wrap text-sm">

            {/* DASHBOARD */}
            <Link
              href="/dashboard"
              className="text-gray-500 hover:text-[#546512] transition"
            >
              Dashboard
            </Link>

            {breadcrumbs.map((crumb, idx) => {

              const isLast =
                idx === breadcrumbs.length - 1

              return (

                <div
                  key={idx}
                  className="flex items-center gap-2"
                >

                  <ChevronRight
                    size={15}
                    className="text-gray-400"
                  />

                  <span
                    className={`capitalize
                      ${isLast
                        ? "font-semibold text-[#1f2937]"
                        : "text-gray-500"
                      }`}
                  >

                    {crumb.replaceAll("-", " ")}

                  </span>

                </div>
              )
            })}

          </div>

          {/* CONTENT */}
          <div className="space-y-6">

            {children}

          </div>

          {/* SESSION */}
          <SessionWarning />

        </main>

      </div>

    </div>
  )
}

/* =========================
   SIDEBAR SECTION
========================= */

function SidebarSection({
  title,
  items,
  pathname,
  collapsed,
}: {
  title: string
  items: NavItem[]
  pathname: string
  collapsed: boolean
}) {

  return (
    <div className="mb-8">

      {!collapsed && (

        <p className="text-[11px] uppercase tracking-wider text-white/40 px-3 mb-3">

          {title}

        </p>

      )}

      <nav className="space-y-1">

        {items.map((item) => {

          const active =
            pathname.startsWith(item.href)

          const Icon = item.icon

          return (

            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : ""}
              className={`group relative flex items-center rounded-xl transition-all duration-200
              ${collapsed
                  ? "justify-center h-14"
                  : "gap-3 px-4 py-3"
                }
              ${active
                  ? "bg-[#546512] text-white shadow-lg"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
            >

              <Icon size={20} />

              {!collapsed && (

                <span className="text-sm font-medium">

                  {item.label}

                </span>

              )}

              {/* TOOLTIP */}
              {collapsed && (

                <div className="absolute left-full ml-3 px-3 py-2 rounded-lg bg-[#111827] text-white text-xs whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">

                  {item.label}

                </div>

              )}

            </Link>
          )
        })}

      </nav>

    </div>
  )
}
