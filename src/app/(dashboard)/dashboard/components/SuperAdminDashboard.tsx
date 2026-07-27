"use client"

import { useEffect, useState } from "react"

import {
  Scale,
  Gavel,
  Landmark,
  ShieldCheck,
  Wallet,
  TrendingUp,
  Users,
  BellRing,
  CalendarClock,
  ArrowUpRight,
  Activity,
  FileText,
  BarChart3, FileClock, Settings,
} from "lucide-react"
import DashboardSkeleton2 from "@/components/ui/DashboardSkeleton2"
import { usePermissions } from "@/hooks/usePermissions"

export default function SuperAdminDashboard() {

  const { isLoading } = usePermissions()

  const [loading, setLoading] = useState(true)

  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetchDashboard()
  }, [])

  async function fetchDashboard() {

    try {

      setLoading(true)

      const res = await fetch("/api/dashboard/admin-overview")

      const json = await res.json()

      setData(json)

    } catch (error) {

      console.error(error)

    } finally {

      setLoading(false)

    }
  }

  if (loading || isLoading) {
    return <DashboardSkeleton2 />
  }

  const stats = data?.stats || {}

  const logs = data?.logs || []

  const hearings = data?.hearings || []

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

        <div>

          <div className="flex items-center gap-3">

            <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center">

              <Scale
                size={28}
                className="text-[#546512]"
              />

            </div>

            <div>

              <h1 className="text-3xl font-bold text-[#1f2937]">

                My Dashboard

              </h1>

              <p className="text-gray-500 mt-1">

                Directorate of Legal Services & Litigation Oversight

              </p>

            </div>

          </div>

        </div>

        {/* REPORTING PERIOD */}
        <div className="bg-white border border-[#e5e7eb] rounded-2xl px-5 py-4 shadow-sm">

          <p className="text-xs uppercase tracking-wide text-gray-400">

            Reporting Period

          </p>

          <p className="text-sm font-semibold text-[#1f2937] mt-1">

            {new Date().toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}

          </p>

        </div>

      </div>

      {/* EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

        {/* ACTIVE CASES */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-start justify-between">

            <div>

              <p className="text-sm text-gray-500">
                Active Cases
              </p>

              <h2 className="text-1xl font-bold text-[#1f2937] mt-2">

                {stats.activeCases?.toLocaleString() || 0}

              </h2>

            </div>

            <div className="w-12 h-12 rounded-xl bg-[#546512]/10 flex items-center justify-center">

              <Scale
                size={22}
                className="text-[#546512]"
              />

            </div>

          </div>

          <div className="mt-6 flex items-center gap-2 text-sm">

            <TrendingUp
              size={16}
              className="text-green-600"
            />

            <span className="text-green-600 font-medium">
              +8%
            </span>

            <span className="text-gray-500">
              from previous month
            </span>

          </div>

        </div>

        {/* HEARINGS */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-start justify-between">

            <div>

              <p className="text-sm text-gray-500">

                Upcoming Hearings

              </p>

              <h2 className="text-1xl font-bold text-[#1f2937] mt-2">

                {stats.hearings || 0}

              </h2>

            </div>

            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">

              <Gavel
                size={22}
                className="text-blue-700"
              />

            </div>

          </div>

          <p className="mt-6 text-sm text-gray-500">

            Scheduled court appearances and hearing dates

          </p>

        </div>

        {/* FINANCIAL EXPOSURE */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-start justify-between">

            <div>

              <p className="text-sm text-gray-500">

                Financial Exposure

              </p>

              <h2 className="text-1xl font-bold text-[#1f2937] mt-2">

                KES {stats.exposure?.toLocaleString() || "0"}

              </h2>

            </div>

            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">

              <Wallet
                size={22}
                className="text-red-700"
              />

            </div>

          </div>

          <p className="mt-6 text-sm text-gray-500">

            Total active claimed liability exposure

          </p>

        </div>

        {/* SAVINGS */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-start justify-between">

            <div>

              <p className="text-sm text-gray-500">

                KWS Savings

              </p>

              <h2 className="text-1xl font-bold text-[#1f2937] mt-2">

                KES {stats.savings?.toLocaleString() || "0"}

              </h2>

            </div>

            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">

              <ShieldCheck
                size={22}
                className="text-green-700"
              />

            </div>

          </div>

          <p className="mt-6 text-sm text-gray-500">

            Reduced financial exposure from litigation outcomes

          </p>

        </div>

      </div>

      {/* SECOND GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* CASE STATUS */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-lg font-semibold text-[#1f2937]">

                Case Status Overview

              </h2>

              <p className="text-sm text-gray-500 mt-1">

                Distribution of litigation matters by current status

              </p>

            </div>

            <BarChart3
              size={22}
              className="text-[#546512]"
            />

          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-8">

            <div className="rounded-2xl bg-[#f8fafc] p-5 border border-[#edf0f2]">

              <p className="text-sm text-gray-500">

                Active Hearing

              </p>

              <h3 className="text-1xl font-bold mt-3 text-[#1f2937]">

                {stats?.activeHearing.toLocaleString() || 0}

              </h3>

            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-5 border border-[#edf0f2]">

              <p className="text-sm text-gray-500">

                Awaiting Judgment

              </p>

              <h3 className="text-1xl font-bold mt-3 text-[#1f2937]">

                {stats.awaitingJudgment.toLocaleString() || 0}

              </h3>

            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-5 border border-[#edf0f2]">

              <p className="text-sm text-gray-500">

                Appeal Filed

              </p>

              <h3 className="text-1xl font-bold mt-3 text-[#1f2937]">

                {stats.appeals.toLocaleString() || 0}

              </h3>

            </div>

            <div className="rounded-2xl bg-[#f8fafc] p-5 border border-[#edf0f2]">

              <p className="text-sm text-gray-500">

                Closed Cases

              </p>

              <h3 className="text-1xl font-bold mt-3 text-[#1f2937]">

                {stats.closedCases.toLocaleString() || 0}

              </h3>

            </div>

          </div>

        </div>

        {/* QUICK ACTIONS */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-lg font-semibold text-[#1f2937]">

                Quick Actions

              </h2>

              <p className="text-sm text-gray-500 mt-1">

                Your Frequently used operations

              </p>

            </div>

            <Activity
              size={22}
              className="text-[#546512]"
            />

          </div>

          <div className="mt-6 space-y-4">

            <QuickButton
              title="View Log Details"
              icon={FileClock}
              href="/register/audit-logs/details"
            />

            <QuickButton
              title="Manage Users Roles"
              icon={ShieldCheck}
              href="/register/settings/roles/details"
            />

            <QuickButton
              title="Account Settings"
              icon={Settings}
              href="/register/settings/details"
            />

            <QuickButton
              title="Manage Legal Officers"
              icon={Users}
              href="/register/settings/users/list"
            />

          </div>

        </div>

      </div>

      {/* THIRD GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* UPCOMING HEARINGS */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-lg font-semibold text-[#1f2937]">

                Upcoming Hearings

              </h2>

              <p className="text-sm text-gray-500 mt-1">

                Scheduled court sessions and appearances

              </p>

            </div>

            <BellRing
              size={22}
              className="text-[#546512]"
            />

          </div>

          <div className="mt-6 space-y-4">

            {hearings.length > 0 ? (
              hearings.map((hearing: any) => (

                <div
                  key={hearing.id}
                  className="border border-[#edf0f2] rounded-2xl p-4 hover:bg-[#fafafa] transition"
                >

                  <div className="flex items-start justify-between gap-4">

                    <div>

                      <p className="font-semibold text-[#1f2937]">

                        {hearing.caseNumber}

                      </p>

                      <p className="text-sm text-gray-500 mt-1">

                        {hearing.claimant}

                      </p>

                      <p className="text-xs text-gray-400 mt-2">

                        {hearing.station}

                      </p>

                    </div>

                    <div className="text-right">

                      <p className="text-sm font-medium text-[#546512]">

                        {hearing.date}

                      </p>

                      <p className="text-xs text-gray-500 mt-1">

                        {hearing.time}

                      </p>

                    </div>

                  </div>

                </div>

              ))
            ) : (

              <div className="text-center py-10">

                <Landmark
                  size={42}
                  className="mx-auto text-gray-300"
                />

                <p className="text-sm text-gray-500 mt-3">

                  No upcoming hearings scheduled

                </p>

              </div>

            )}

          </div>

        </div>

        {/* RECENT ACTIVITY */}
        <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h2 className="text-lg font-semibold text-[#1f2937]">

                Recent Legal Activity

              </h2>

              <p className="text-sm text-gray-500 mt-1">

                Latest operational updates and system events

              </p>

            </div>

            <ArrowUpRight
              size={22}
              className="text-[#546512]"
            />

          </div>

          {/* <MyActivity logs={logs} /> */}

        </div>

      </div>

    </div>
  )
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