"use client"

import Link from "next/link"
import {
  Settings,
  Users,
  Shield,
  Building2,
  MapPin,
  FileText,
  GitBranch,
  Database,
  Workflow,
  Eye,
  BarChart3,
  Landmark,
  Gavel,
} from "lucide-react"

import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { useAuth } from "@/hooks/useAuth"

const SETTINGS_GROUPS = [
  // {
  //   title: "Governance & Legal Structure",
  //   roles: ["HOD_LEGAL"],
  //   items: [
  //     {
  //       title: "System Oversight",
  //       description: "Full system governance and legal control",
  //       icon: Landmark,
  //       href: "/desk/settings/governance",
  //       permission: PERMISSIONS.VIEW_ALL_CASES,
  //     },
  //     {
  //       title: "Legal Policy Rules",
  //       description: "Define legal workflows and escalation rules",
  //       icon: Gavel,
  //       href: "/desk/settings/policies",
  //       permission: PERMISSIONS.OVERRIDE_CASE_DECISION,
  //     },
  //   ],
  // },

  // {
  //   title: "Regional Administration",
  //   roles: ["SUPER_ADMIN", "HOD_LEGAL"],
  //   items: [
  //     {
  //       title: "Regions & Stations",
  //       description: "Manage conservation regions and stations",
  //       icon: MapPin,
  //       href: "/desk/settings/regions",
  //       permission: PERMISSIONS.MANAGE_REGIONS,
  //     },
  //     {
  //       title: "Cluster Management",
  //       description: "Organize case clusters for reporting",
  //       icon: GitBranch,
  //       href: "/register/settings/clusters",
  //       permission: PERMISSIONS.MANAGE_CLUSTERS,
  //     },
  //   ],
  // },

  // {
  //   title: "Case System Configuration",
  //   roles: ["HOD_LEGAL", "REGIONAL_LEGAL_OFFICER", "LEGAL_OFFICER"],
  //   items: [
  //     {
  //       title: "Case Workflow",
  //       description: "Configure case stages and transitions",
  //       icon: Workflow,
  //       href: "/desk/settings/workflow",
  //       permission: PERMISSIONS.UPDATE_CASE_STATUS,
  //     },
  //     {
  //       title: "Court Registry",
  //       description: "Manage courts, levels, and stations",
  //       icon: Building2,
  //       href: "/desk/settings/courts",
  //       permission: "",
  //     },
  //   ],
  // },

  {
    title: "User & Access Control",
    roles: ["HOD_LEGAL", "SUPER_ADMIN"],
    items: [
      {
        title: "User Management",
        description: "Create and manage system users",
        icon: Users,
        href: "/register/settings/users/list",
        permission: PERMISSIONS.VIEW_USER,
      },
      {
        title: "Roles & Permissions",
        description: "Assign access levels and permissions",
        icon: Shield,
        href: "/register/settings/roles/details",
        permission: PERMISSIONS.ASSIGN_PERMISSION,
      },
    ],
  },

  {
    title: "Reports & Audit",
    roles: ["SUPER_ADMIN"],
    items: [
      {
        title: "Case Reports",
        description: "View litigation summaries and analytics",
        icon: BarChart3,
        href: "/register/settings/reports/details",
        permission: PERMISSIONS.VIEW_REPORTS,
      },
      {
        title: "Audit Logs",
        description: "System activity tracking",
        icon: FileText,
        href: "/register/audit-logs/details",
        permission: PERMISSIONS.VIEW_AUDIT_LOGS,
      },
      {
        title: "Data Export",
        description: "Export legal datasets",
        icon: Database,
        href: "/register/reports/details",
        permission: PERMISSIONS.EXPORT_REPORTS,
      },
    ],
  },
]

export default function SettingsPage() {
  const { can } = usePermissions()

  const { roles } = useAuth()

  const isVisible = (group: any) => {
    return group.roles.some((r: string) => roles.includes(r))
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-10">

      {/* HEADER */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-[#546512]/10 text-[#546512]">
          <Settings size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Legal System Settings
          </h1>
          <p className="text-sm text-gray-500">
            Governance, case configuration and system administration
          </p>
        </div>
      </div>

      {/* GROUPS */}
      {SETTINGS_GROUPS.filter(isVisible).map((group, i) => (
        <div key={i} className="space-y-4">

          <h2 className="text-lg font-semibold text-[#546512] border-b pb-2">
            {group.title}
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {group.items
              .filter(item => {
                if (!item.permission) return true

                if (Array.isArray(item.permission)) {
                  return item.permission.some(p => can(p))
                }

                return can(item.permission)
              })
              .map((item, idx) => {

                const Icon = item.icon

                return (
                  <Link
                    key={idx}
                    href={item.href}
                    className="group bg-white border rounded-2xl p-5 hover:shadow-md hover:border-[#546512] transition"
                  >
                    <div className="flex gap-4 items-start">

                      <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-[#546512]/10 text-[#546512] group-hover:bg-[#546512] group-hover:text-white transition">
                        <Icon size={22} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-800 group-hover:text-[#546512]">
                          {item.title}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          {item.description}
                        </p>
                      </div>

                    </div>
                  </Link>
                )
              })}

          </div>

        </div>
      ))}

    </div>
  )
}