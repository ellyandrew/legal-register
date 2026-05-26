"use client"

import Link from "next/link"
import { useState, useEffect, useCallback } from "react"
import {
  Users,
  Search,
  Filter,
  RotateCcw,
  Plus,
  Download,
  X,
  Eye,
  Pencil,
  Shield,
  MapPin,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  UserCheck,
  UserCog,
} from "lucide-react"
import { useToast } from "@/components/ui/Toast"
import { useRouter } from "next/navigation"
import RoleSelect from "@/components/forms/RoleSelect"
import LocationFilter from "@/components/forms/LocationFilter"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"
import { getRoleUI } from "@/lib/helper/role-ui"
import { formatTimelineTime } from "@/lib/helper/formatTimelineTime"

export default function UsersPage() {
  const toast = useToast()
  const router = useRouter()
  const { can } = usePermissions()

  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<any[]>([])
  const [resetKey, setResetKey] = useState(0)

  const [filters, setFilters] = useState({
    search: "",
    role: "",
    status: "",
    region: "",
    station: "",
    page: 1,
  })

  const fetchUsers = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        search: filters.search || "",
        role: filters.role || "",
        status: filters.status || "",
        region_id: filters.region || "",
        station_id: filters.station || "",
        page: String(filters.page || 1),
        limit: "10",
      })

      const res = await fetch(`/api/settings/users/list?${params}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      setUsers(data.data || [])

      setMeta(data.pagination)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [
    filters.page,
    filters.search,
    filters.role,
    filters.status,
    filters.region,
    filters.station
  ])

  const handleLocationChange = useCallback((value: any) => {
    setFilters(prev => ({
      ...prev,
      region: value?.region_id ? String(value.region_id) : "",
      station: value?.station_id ? String(value.station_id) : ""
    }))
  }, [])

  const resetFilters = () => {
    setFilters({
      search: "",
      role: "",
      status: "",
      region: "",
      station: "",
      page: 1,
    })
    setResetKey(prev => prev + 1)
  }

  const page = meta.page ?? 1
  const limit = meta.limit ?? 10
  const total = meta.total ?? 0
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = total === 0 ? 0 : Math.min(page * limit, total)

  // const users = [
  //   {
  //     id: 1,
  //     name: "Jane Mwangi",
  //     username: "jmwangi",
  //     email: "jane.mwangi@kws.go.ke",
  //     role: "HOD_LEGAL",
  //     region: "HQ Nairobi",
  //     station: "Head Office",
  //     status: "ACTIVE",
  //     lastSeen: "2 mins ago",
  //   },
  //   {
  //     id: 2,
  //     name: "Samuel Kariuki",
  //     username: "skariuki",
  //     email: "samuel.kariuki@kws.go.ke",
  //     role: "REGIONAL_LEGAL_OFFICER",
  //     region: "Nakuru",
  //     station: "Nakuru Station",
  //     status: "ACTIVE",
  //     lastSeen: "10 mins ago",
  //   },
  //   {
  //     id: 3,
  //     name: "Mercy Achieng",
  //     username: "machieng",
  //     email: "mercy.achieng@kws.go.ke",
  //     role: "LEGAL_OFFICER",
  //     region: "Mombasa",
  //     station: "Coast Region",
  //     status: "INACTIVE",
  //     lastSeen: "3 days ago",
  //   },
  //   {
  //     id: 4,
  //     name: "Peter Kiptoo",
  //     username: "pkiptoo",
  //     email: "peter.kiptoo@kws.go.ke",
  //     role: "LEGAL_CLERK",
  //     region: "Eldoret",
  //     station: "North Rift",
  //     status: "ACTIVE",
  //     lastSeen: "1 hour ago",
  //   },
  // ]

  const formatText = (text: string) =>
    text
      ?.replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase())

  const getRoleBadge = (role: string) => {

    switch (role) {

      case "HOD_LEGAL":
        return "bg-purple-100 text-purple-700 border-purple-200"

      case "REGIONAL_LEGAL_OFFICER":
        return "bg-blue-100 text-blue-700 border-blue-200"

      case "LEGAL_OFFICER":
        return "bg-green-100 text-green-700 border-green-200"

      case "LEGAL_CLERK":
        return "bg-yellow-100 text-yellow-700 border-yellow-200"

      default:
        return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-[#546512]/10 text-[#546512]">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              User Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage legal officers, clerks, regional officers and system access
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="bg-white border border-[#546512] text-[#546512] px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[#546512] hover:text-white transition cursor-pointer"
          >
            <Download size={18} />
            Export
          </button>

          {can(PERMISSIONS.CREATE_USER) && (
            <Link
              href="/register/settings/users/create"
              className="bg-[#546512] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:opacity-90 transition"
            >
              <Plus size={18} />
              Create User
            </Link>
          )}

          <Link
            href="/dashboard"
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-100 transition"
          >
            <X size={18} />
            Close
          </Link>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-2">
          <div className="flex items-center border border-gray-300 rounded-xl px-3 bg-white focus-within:ring-2 focus-within:ring-[#546512]">
            <Search size={18} className="text-gray-400" />
            <input
              placeholder="Search name, user..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  search: e.target.value,
                }))
              }
              className="w-full p-2.5 outline-none text-sm"
            />
          </div>

          <RoleSelect
            label=""
            resetKey={resetKey}
            onChange={(value) =>
              setFilters((prev) => ({
                ...prev,
                role: value?.name || "",
              }))
            }
          />

          <div className="xl:col-span-2">
            <LocationFilter
              label=""
              resetKey={resetKey}
              onChange={handleLocationChange}
            />
          </div>

          {/* STATUS */}
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value,
              }))
            }
            className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          {/* ACTIONS */}
          <div className="flex gap-2">
            <button
              onClick={resetFilters}
              className="border border-gray-300 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="font-semibold text-gray-800">
              System Users
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Active and inactive legal department users
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-700">{users.length.toLocaleString()}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#f8f8f3] border-b border-gray-200">
              <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4 font-semibold">
                  User
                </th>
                <th className="px-6 py-4 font-semibold">
                  Role
                </th>
                <th className="px-6 py-4 font-semibold">
                  Location
                </th>
                <th className="px-6 py-4 font-semibold">
                  Status
                </th>
                <th className="px-6 py-4 font-semibold">
                  Last Activity
                </th>
                <th className="px-6 py-4 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>

              {loading ? (

                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 rounded bg-gray-200 animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))

              ) : users.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <Users size={42} />
                      <p className="text-sm">
                        No users found
                      </p>
                    </div>
                  </td>
                </tr>

              ) : (

                  users.map((user) => (

                    <tr
                      key={user.user_id}
                      className="border-b border-gray-100 hover:bg-[#fafaf7] transition"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-[#546512]/10 text-[#546512] flex items-center justify-center font-semibold">
                            {user.full_name
                              .split(" ")
                              .map((n: any) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>

                          <div>
                            <p className="font-medium text-gray-800 text-sm">
                              {user.full_name}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              @{user.username}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        {user.user_roles.map((ur: any) => {
                          const roleUI = getRoleUI(ur.role.name)
                          const Icon = roleUI.icon

                          return (
                            <span
                              key={ur.role.role_id}
                              className={`inline-flex font-semibold items-center gap-2 px-3 py-1 rounded-full font-medium text-xs ${roleUI.color}`}
                            >
                              <Icon size={14} />
                              {roleUI.label}
                            </span>
                          )
                        })}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-start gap-2">
                          <MapPin size={16} className="text-gray-400 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {user?.region.region_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {user?.station.station_name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`px-2.5 py-1 text-xs rounded-full font-medium flex items-center gap-1
                          ${user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"}
                        `}
                        >
                          {user.isActive ? (
                            <>
                              <CheckCircle2 size={16} /> Active
                            </>
                          ) : (
                            <>
                              <XCircle size={16} /> Inactive
                            </>
                          )}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-xs italic text-gray-500">
                        {user.event_logs?.[0]
                          ? `${formatText(user.event_logs[0].action)} • ${formatTimelineTime(
                              user.event_logs[0].createdAt
                            ).toLocaleString()}`
                          : "No activity"}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-5">

                        <div className="flex justify-end items-center gap-2">
                        {can(PERMISSIONS.VIEW_USER) && (
                          <Link
                            href={`/register/settings/users/edit/${user.user_id}`}
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition"
                          >
                            <MoreHorizontal size={16} />
                          </Link>
                        )}
                        </div>
                      </td>
                    </tr>

                  ))
                )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-6 py-4 border-t border-gray-200 bg-[#fafbf7]">

          <div className="text-sm text-gray-600">
            Showing{" "}
            <span className="font-semibold">
              {start}
            </span>
            {" "}to{" "}
            <span className="font-semibold">
              {end}
            </span>
            {" "}of{" "}
            <span className="font-semibold">
              {total}
            </span>
            {" "}users
          </div>

          <div className="flex items-center gap-2">

            <button
              disabled={meta.page === 1}
              onClick={() =>
                setFilters(prev => ({
                  ...prev,
                  page: prev.page - 1,
                }))
              }
              className="h-10 px-4 rounded-lg border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ChevronLeft size={16} />
              Prev
            </button>

            <div className="px-4 text-sm font-medium text-gray-700">
              Page {meta.page} of {meta.totalPages || 1}
            </div>

            <button
              disabled={meta.page >= meta.totalPages}
              onClick={() =>
                setFilters(prev => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="h-10 px-4 rounded-lg border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      </div>

    </div>
  )
}