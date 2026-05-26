"use client"

import Link from "next/link"
import { useState } from "react"

import {
  BarChart3,
  FileSpreadsheet,
  FileText,
  Scale,
  ShieldCheck,
  CalendarDays,
  TrendingUp,
  Clock3,
  FolderOpen,
  ChevronRight,
  Download,
  Filter,
  PieChart,
  Activity,
  Building2,
  Gavel,
  AlertCircle,
  X
} from "lucide-react"

const reports = [
  {
    title: "Litigation Summary Report",
    description:
      "Comprehensive overview of all litigation cases, statuses and outcomes.",
    icon: Scale,
    category: "Litigation",
    color: "text-blue-600 bg-blue-100",
  },
  {
    title: "Wildlife Compensation Claims",
    description:
      "Track wildlife damage compensation claims and settlement progress.",
    icon: ShieldCheck,
    category: "Claims",
    color: "text-green-600 bg-green-100",
  },
  {
    title: "Court Hearings Schedule",
    description:
      "Upcoming hearings, mentions, judgments and court activity schedules.",
    icon: CalendarDays,
    category: "Hearings",
    color: "text-yellow-600 bg-yellow-100",
  },
  {
    title: "Regional Performance Report",
    description:
      "Monitor legal operations and case distribution by region and station.",
    icon: Building2,
    category: "Regional",
    color: "text-purple-600 bg-purple-100",
  },
  {
    title: "Case Outcome Analysis",
    description:
      "Analyze won, lost, settled and appealed litigation matters.",
    icon: TrendingUp,
    category: "Analysis",
    color: "text-emerald-600 bg-emerald-100",
  },
  {
    title: "Audit & Compliance Logs",
    description:
      "Review user activities, system access and compliance tracking.",
    icon: Activity,
    category: "Audit",
    color: "text-red-600 bg-red-100",
  },
]

const recentReports = [
  {
    name: "Quarterly Litigation Performance",
    generatedBy: "HOD LEGAL",
    date: "09 May 2026 • 09:20 AM",
    format: "PDF",
    size: "2.1 MB",
  },
  {
    name: "Court Attendance Summary",
    generatedBy: "LEGAL OFFICER",
    date: "08 May 2026 • 03:40 PM",
    format: "EXCEL",
    size: "1.4 MB",
  },
  {
    name: "Regional Case Distribution",
    generatedBy: "SPADMIN",
    date: "08 May 2026 • 11:10 AM",
    format: "PDF",
    size: "3.7 MB",
  },
]

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("30")
  const [reportType, setReportType] = useState("")

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 text-[#546512] flex items-center justify-center">
            <BarChart3 size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Reports & Analytics
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Generate operational, litigation and compliance reports across the legal management system.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="h-11 px-4 rounded-xl bg-[#546512] hover:bg-[#43510e] text-white transition flex items-center gap-2 cursor-pointer">
            <Download size={18} />
            Generate Report
          </button>

          <Link
            href="/dashboard"
            className="h-11 px-4 rounded-xl border border-gray-300 hover:border-red-300 hover:text-red-600 transition flex items-center gap-2"
          >
            <X size={18} />
            Close
          </Link>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-sm">

        <div className="flex items-center gap-2 mb-5">
          <Filter size={18} className="text-[#546512]" />
          <h2 className="font-semibold text-gray-800">
            Report Filters
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="h-11 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-[#546512]"
          >
            <option value="">All Report Categories</option>
            <option value="LITIGATION">Litigation Reports</option>
            <option value="CLAIMS">Claims Reports</option>
            <option value="HEARINGS">Hearings Reports</option>
            <option value="AUDIT">Audit Reports</option>
          </select>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-11 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-[#546512]"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 3 Months</option>
            <option value="365">Last 12 Months</option>
          </select>

          <button className="h-11 rounded-xl border border-[#546512] text-[#546512] hover:bg-[#546512] hover:text-white transition flex items-center justify-center gap-2 cursor-pointer">
            <Download size={16} />
            Export All Reports
          </button>

        </div>
      </div>

      {/* REPORT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {reports.map((report, index) => {
          const Icon = report.icon

          return (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm hover:shadow-md hover:border-[#546512]/30 transition group"
            >

              <div className="flex items-start justify-between mb-5">

                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${report.color}`}
                >
                  <Icon size={26} />
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                  {report.category}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-[#546512] transition">
                  {report.title}
                </h3>

                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                  {report.description}
                </p>
              </div>

              <div className="flex items-center gap-2 mt-6">

                <button className="flex-1 h-11 rounded-xl bg-[#546512] hover:bg-[#43510e] text-white transition flex items-center justify-center gap-2 text-sm cursor-pointer">
                  <FileText size={16} />
                  PDF
                </button>

                <button className="flex-1 h-11 rounded-xl border border-gray-300 hover:border-[#546512] hover:text-[#546512] transition flex items-center justify-center gap-2 text-sm cursor-pointer">
                  <FileSpreadsheet size={16} />
                  Excel
                </button>

              </div>

            </div>
          )
        })}

      </div>

      {/* ANALYTICS OVERVIEW */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-2 bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">

            <div>
              <h2 className="font-semibold text-gray-800">
                Report Insights
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Operational statistics and litigation trends
              </p>
            </div>

            <PieChart size={20} className="text-[#546512]" />
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">

            <div className="border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FolderOpen size={22} />
                </div>

                <span className="text-sm text-green-600 font-medium">
                  +12%
                </span>
              </div>

              <h3 className="text-2xl font-bold text-gray-900">
                1,284
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Total Registered Cases
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-100 text-yellow-600 flex items-center justify-center">
                  <Clock3 size={22} />
                </div>

                <span className="text-sm text-red-600 font-medium">
                  +4%
                </span>
              </div>

              <h3 className="text-2xl font-bold text-gray-900">
                248
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Active Hearings Pending
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                  <Gavel size={22} />
                </div>

                <span className="text-sm text-green-600 font-medium">
                  +18%
                </span>
              </div>

              <h3 className="text-2xl font-bold text-gray-900">
                78%
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Litigation Success Rate
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                  <AlertCircle size={22} />
                </div>

                <span className="text-sm text-yellow-600 font-medium">
                  Attention
                </span>
              </div>

              <h3 className="text-2xl font-bold text-gray-900">
                17
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Cases Awaiting Judgment
              </p>
            </div>

          </div>
        </div>

        {/* RIGHT */}
        <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800">
              Recent Generated Reports
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Recently exported reports and analytics
            </p>
          </div>

          <div className="divide-y divide-gray-100">

            {recentReports.map((report, index) => (
              <div
                key={index}
                className="p-5 hover:bg-gray-50 transition"
              >

                <div className="flex items-start justify-between gap-3">

                  <div className="flex-1">

                    <h3 className="font-medium text-gray-900 text-sm">
                      {report.name}
                    </h3>

                    <div className="space-y-1 mt-2">

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock3 size={13} />
                        {report.date}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Activity size={13} />
                        Generated by {report.generatedBy}
                      </div>

                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-2 py-1 rounded-lg text-xs font-medium bg-[#546512]/10 text-[#546512]">
                      {report.format}
                    </span>

                    <p className="text-xs text-gray-400 mt-2">
                      {report.size}
                    </p>
                  </div>

                </div>

              </div>
            ))}

          </div>

          <div className="p-5 border-t border-gray-200">
            <button className="w-full h-11 rounded-xl border border-gray-300 hover:border-[#546512] hover:text-[#546512] transition flex items-center justify-center gap-2 text-sm cursor-pointer">
              View Full History
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}