"use client"

import {
  Scale,
  Landmark,
  Users,
  FileText,
  Gavel,
  ClipboardList,
  AlertTriangle,
  Activity,
  Building2,
  FolderKanban,
  UserCheck,
  BookOpen,
  Shield,
  CalendarClock,
  TrendingUp, ArrowUpRight
} from "lucide-react"
import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { usePermissions } from "@/hooks/usePermissions"
import DashboardSkeleton from "@/components/ui/DashboardSkeleton"
import { useRouter, useSearchParams } from "next/navigation"
import { useToast } from "@/components/ui/Toast"
import DashboardStatCard from "./DashboardStatCard"
import RecentActivities, { type RecentActivityItem } from "./RecentActivities"
import UpcomingActivities, { type UpcomingActivityItem } from "./UpcomingActivities"

export default function LegalDashboard() {

  const { roles } = useAuth()

  const { can, isLoading } = usePermissions()
  const router = useRouter()
  const searchParams = useSearchParams()
  const toast = useToast()

  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const upcomingActivities: UpcomingActivityItem[] = data?.upcomingActivities ?? []
  const recentActivities: RecentActivityItem[] = data?.logs ?? []

  useEffect(() => {
    fetchDashboard()
  }, [])

  async function fetchDashboard() {

    try {

      setLoading(true)

      const res = await fetch("/api/dashboard/legal-overview")

      const json = await res.json()

      setData(json)

    } catch (error) {

      console.error(error)

    } finally {

      setLoading(false)

    }
  }

  const canView = roles.includes("HOD_LEGAL") || roles.includes("CASE_WORKFLOW_OFFICER") || roles.includes("CASE_RECORDS_OFFICER")

  // SESSION EXPIRED
  // useEffect(() => {
  //   if (searchParams.get("session-expire") === "true") {
  //     toast("Session expired. Login again.", "error")
  //     router.replace("/login")
  //   }
  // }, [searchParams, toast, router])

  if (loading || isLoading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-10">

      {/* ================= GLOBAL SECTION ================= */}
      <Section title="Regions Legal Overview" icon={Scale}>

        <div className="grid md:grid-cols-4 gap-4">

          <KPI label="Total Cases" value={data.global.totalCases.toLocaleString()} icon={FileText} />
          <KPI label="Active Cases" value={data.global.activeCases} icon={Activity} />
          <KPI label="Closed Cases" value={data.global.closedCases} icon={Shield} />
          <KPI label="Appeals" value={data.global.appeals} icon={Gavel} />

        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-6">

          <KPI
            label="Financial Exposure"
            value={`KES ${data.global.exposure.toLocaleString()}`}
            icon={AlertTriangle}
          />

          <KPI
            label="KWS Savings"
            value={`KES ${data.global.savings.toLocaleString()}`}
            icon={TrendingUp}
          />

          <KPI
            label="Upcoming Activities"
            value={data.global.upcomingActivities}
            icon={CalendarClock}
          />

        </div>

      </Section>

      {/* ================= HOD LEGAL ================= */}
      {canView && (
        <Section title="Head of Legal - Strategic Control" icon={Landmark}>

          <div className="grid md:grid-cols-4 gap-4">

            <InfoCard label="Regions Managed" value={data.hod.regions} icon={Building2} />
            <InfoCard label="Approval Queue" value={data.hod.approvalQueue} icon={ClipboardList} />
            <InfoCard label="Audit Flags" value={data.hod.auditFlags} icon={AlertTriangle} />
            <InfoCard label="Worst Region" value={data.hod.worstRegion} icon={AlertTriangle} />

          </div>

          <div className="mt-6 p-4 border rounded-xl bg-gray-50">

            <h3 className="font-semibold text-gray-700">
              Regional Performance Insight
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Top performing region: <b>{data.hod.topRegion}</b>
            </p>

          </div>

        </Section>
      )}

      {/* ================= REGIONAL OFFICER ================= */}
      {roles.includes("REGIONAL_LEGAL_OFFICER") && (
        <Section title="Regional Legal Operations" icon={Building2}>

          <div className="grid md:grid-cols-4 gap-4">

            <InfoCard label="Stations" value={data.regional.stations} icon={FolderKanban} />
            <InfoCard label="Regional Cases" value={data.regional.regionCases} icon={FileText} />
            <InfoCard label="Officers" value={data.regional.officers} icon={Users} />
            <InfoCard label="Overdue Cases" value={data.regional.overdueCases} icon={AlertTriangle} />

          </div>

        </Section>
      )}

      {/* ================= LEGAL OFFICER ================= */}
      {roles.includes("LEGAL_OFFICER") && (
        <Section title="My Case Workbench" icon={UserCheck}>

          <div className="grid md:grid-cols-3 gap-4">

            <InfoCard label="My Cases" value={data.officer.myCases} icon={FileText} />
            <InfoCard
              label="My Activities"
              value={data.officer.upcomingActivities}
              icon={CalendarClock}
            />
            <InfoCard label="Pending Updates" value={data.officer.pendingUpdates} icon={AlertTriangle} />

          </div>

          <div className="mt-6 bg-white border border-gray-200 rounded-xl p-4">

            <h3 className="font-semibold mb-2">Quick Actions</h3>

            <ul className="text-sm space-y-1 text-gray-600">

              <li>
                <QuickButton
                  title="Update Cases Status"
                  icon={Gavel}
                  href="/register/cases/list"
                />
              </li>
              <li>
                <QuickButton
                  title="Add Case Activity"
                  icon={CalendarClock}
                  href="/register/activities"
                />
              </li>
              <li>
                <QuickButton
                  title="Upload Case Documents"
                  icon={FileText}
                  href="/register/cases/list"
                />
              </li>

            </ul>

          </div>

        </Section>
      )}

      {/* ================= LEGAL CLERK ================= */}
      {roles.includes("LEGAL_CLERK") && (
        <Section title="Case Data Entry & Documentation" icon={BookOpen}>

          <div className="grid md:grid-cols-3 gap-4">

            <InfoCard label="Pending Entries" value={data.clerk.pendingEntries} icon={ClipboardList} />
            <InfoCard label="Document Queue" value={data.clerk.documentQueue} icon={FileText} />
            <InfoCard label="Corrections Needed" value={data.clerk.corrections} icon={AlertTriangle} />

          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">

            <p className="text-sm text-yellow-700">
              Ensure all case entries are validated before submission to court tracking system.
            </p>

          </div>

        </Section>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <UpcomingActivities items={upcomingActivities} />
        <RecentActivities
          items={recentActivities}
          title="My Recent Activity"
          description="Your latest actions in the legal register"
        />
      </div>

    </div>
  )
}

/* ================= REUSABLE UI COMPONENTS ================= */

function Section({
  title,
  icon: Icon,
  children,
}: any) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">

      <div className="flex items-center gap-3 mb-6">

        <div className="w-10 h-10 bg-[#546512]/10 rounded-xl flex items-center justify-center">

          <Icon className="text-[#546512]" size={20} />

        </div>

        <h2 className="text-lg font-semibold text-gray-800">
          {title}
        </h2>

      </div>

      {children}

    </div>
  )
}

function KPI({ label, value, icon: Icon }: any) {
  return <DashboardStatCard label={label} value={value} icon={Icon} />
}

function InfoCard({ label, value, icon: Icon }: any) {
  return <DashboardStatCard label={label} value={value} icon={Icon} />
}


/* QUICK ACTION BUTTON */
function QuickButton({
  title,
  icon: Icon,
  href,
}: {
  title: string
  icon: any
  href: string
}) {

  return (
    <a
      href={href}
      className="flex items-center justify-between border border-[#edf0f2] rounded-2xl px-5 py-4 hover:bg-[#f8fafc] transition group"
    >

      <div className="flex items-center gap-4">

        <div className="w-11 h-11 rounded-xl bg-[#546512]/10 flex items-center justify-center">

          <Icon
            size={20}
            className="text-[#546512]"
          />

        </div>

        <span className="font-medium text-[#1f2937]">

          {title}

        </span>

      </div>

      <ArrowUpRight
        size={18}
        className="text-gray-400 group-hover:text-[#546512] transition"
      />

    </a>
  )
}
