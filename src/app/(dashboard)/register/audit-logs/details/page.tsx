"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import {
  FileClock,
  Search,
  Filter,
  RotateCcw,
  Eye,
  Download,
  Shield,
  User,
  Monitor,
  Clock3,
  MapPin,
  Activity,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  X
} from "lucide-react"

const logsData = [
  {
    id: 1,
    user: "John Kamau",
    role: "HOD LEGAL",
    action: "Updated case status",
    entity: "CASE",
    reference: "KWS/LIT/2026/014",
    ip: "192.168.1.15",
    device: "Chrome / Windows",
    location: "Nairobi HQ",
    createdAt: "09 May 2026 • 09:21 AM",
    severity: "INFO",
  },
  {
    id: 2,
    user: "Mary Wanjiru",
    role: "LEGAL OFFICER",
    action: "Created hearing schedule",
    entity: "HEARING",
    reference: "HEARING-223",
    ip: "192.168.1.22",
    device: "Edge / Windows",
    location: "Nakuru Region",
    createdAt: "09 May 2026 • 08:14 AM",
    severity: "SUCCESS",
  },
  {
    id: 3,
    user: "Peter Kiptoo",
    role: "REGIONAL LEGAL OFFICER",
    action: "Uploaded court attachment",
    entity: "ATTACHMENT",
    reference: "ATT-0092",
    ip: "192.168.1.30",
    device: "Firefox / Linux",
    location: "Eldoret",
    createdAt: "08 May 2026 • 04:41 PM",
    severity: "WARNING",
  },
  {
    id: 4,
    user: "Susan Achieng",
    role: "LEGAL CLERK",
    action: "Generated litigation report",
    entity: "REPORT",
    reference: "REPORT-12",
    ip: "192.168.1.51",
    device: "Chrome / MacOS",
    location: "Kisumu",
    createdAt: "08 May 2026 • 11:03 AM",
    severity: "INFO",
  },
]

const getSeverityStyles = (severity: string) => {
  switch (severity) {
    case "SUCCESS":
      return "bg-green-100 text-green-700 border-green-200"
    case "WARNING":
      return "bg-yellow-100 text-yellow-700 border-yellow-200"
    case "ERROR":
      return "bg-red-100 text-red-700 border-red-200"
    default:
      return "bg-blue-100 text-blue-700 border-blue-200"
  }
}

export default function AuditLogsPage() {
  const [search, setSearch] = useState("")
  const [severity, setSeverity] = useState("")
  const [entity, setEntity] = useState("")
  const [page, setPage] = useState(1)

  const filteredLogs = logsData.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.reference.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase())

    const matchesSeverity = severity
      ? log.severity === severity
      : true

    const matchesEntity = entity
      ? log.entity === entity
      : true

    return matchesSearch && matchesSeverity && matchesEntity
  })

  useEffect(() => {
    setPage(1)
  }, [search, severity, entity])

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center text-[#546512]">
            <FileClock size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Audit Logs
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Monitor system activity, access records and operational changes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="h-11 px-4 rounded-xl border border-[#546512] text-[#546512] hover:bg-[#546512] hover:text-white transition flex items-center gap-2 cursor-pointer">
            <Download size={18} />
            Export Logs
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
            Filter Logs
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

          {/* SEARCH */}
          <div className="flex items-center gap-2 border border-gray-300 rounded-xl px-3 h-11 focus-within:border-[#546512] bg-white">
            <Search size={18} className="text-gray-500" />

            <input
              placeholder="Search user, action, reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent outline-none text-sm"
            />
          </div>

          {/* SEVERITY */}
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="h-11 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-[#546512]"
          >
            <option value="">All Severities</option>
            <option value="INFO">Info</option>
            <option value="SUCCESS">Success</option>
            <option value="WARNING">Warning</option>
            <option value="ERROR">Error</option>
          </select>

          {/* ENTITY */}
          <select
            value={entity}
            onChange={(e) => setEntity(e.target.value)}
            className="h-11 rounded-xl border border-gray-300 px-3 text-sm outline-none focus:border-[#546512]"
          >
            <option value="">All Entities</option>
            <option value="CASE">Case</option>
            <option value="HEARING">Hearing</option>
            <option value="REPORT">Report</option>
            <option value="ATTACHMENT">Attachment</option>
          </select>

          {/* RESET */}
          <button
            onClick={() => {
              setSearch("")
              setSeverity("")
              setEntity("")
            }}
            className="h-11 rounded-xl border border-gray-300 hover:border-[#546512] hover:text-[#546512] transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>

        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">

        {/* TABLE HEADER */}
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">
              Activity Records
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Showing {filteredLogs.length} audit log entries
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
            <Shield size={16} />
            System monitored activity
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[1200px]">
            <thead className="bg-[#f8f9f1] border-b border-gray-200">

              <tr className="text-left text-sm text-gray-600">
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Action</th>
                <th className="px-6 py-4 font-medium">Entity</th>
                <th className="px-6 py-4 font-medium">Reference</th>
                <th className="px-6 py-4 font-medium">System Info</th>
                <th className="px-6 py-4 font-medium">Date & Time</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-center">Actions</th>
              </tr>

            </thead>

            <tbody>

              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <ClipboardList size={34} />
                      <p className="text-sm">
                        No audit logs found
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition"
                  >

                    {/* USER */}
                    <td className="px-6 py-5">

                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#546512]/10 text-[#546512] flex items-center justify-center">
                          <User size={18} />
                        </div>

                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {log.user}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {log.role}
                          </p>
                        </div>
                      </div>

                    </td>

                    {/* ACTION */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Activity
                          size={16}
                          className="text-[#546512]"
                        />

                        {log.action}
                      </div>
                    </td>

                    {/* ENTITY */}
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        {log.entity}
                      </span>
                    </td>

                    {/* REFERENCE */}
                    <td className="px-6 py-5">
                      <span className="font-medium text-sm text-[#546512]">
                        {log.reference}
                      </span>
                    </td>

                    {/* SYSTEM INFO */}
                    <td className="px-6 py-5">
                      <div className="space-y-1">

                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <Monitor size={13} />
                          {log.device}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <MapPin size={13} />
                          {log.location}
                        </div>

                        <div className="text-xs text-gray-400">
                          {log.ip}
                        </div>

                      </div>
                    </td>

                    {/* DATE */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock3 size={15} className="text-gray-400" />
                        {log.createdAt}
                      </div>
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-5">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityStyles(log.severity)}`}
                      >
                        {log.severity}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center">
                        <button className="w-9 h-9 rounded-lg border border-gray-300 hover:border-[#546512] hover:text-[#546512] transition flex items-center justify-center cursor-pointer">
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="px-6 py-4 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">

          <div className="text-sm text-gray-500">
            Showing 1 - {filteredLogs.length} of {filteredLogs.length} logs
          </div>

          <div className="flex items-center gap-2">

            <button
              disabled={page === 1}
              className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>

            <button className="w-10 h-10 rounded-xl bg-[#546512] text-white text-sm font-medium">
              1
            </button>

            <button className="w-10 h-10 rounded-xl border border-gray-300 text-sm hover:border-[#546512] hover:text-[#546512] transition cursor-pointer">
              2
            </button>

            <button className="w-10 h-10 rounded-xl border border-gray-300 text-sm hover:border-[#546512] hover:text-[#546512] transition cursor-pointer">
              3
            </button>

            <button className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center hover:border-[#546512] hover:text-[#546512] transition cursor-pointer">
              <ChevronRight size={18} />
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}