import {
  ShieldCheck,
  Scale,
  Building2,
  FileSearch,
  UserCog,
  Users,
  LucideIcon,
  Workflow,
  FileCheck2,
} from "lucide-react"

type RoleUI = {
  label: string
  icon: LucideIcon
  color: string
  description?: string
}

export const ROLE_UI_MAP: Record<string, RoleUI> = {

  // SYSTEM ADMIN
  SUPER_ADMIN: {
    label: "System Administrator",
    icon: ShieldCheck,
    color: "text-red-700 bg-red-100 border border-red-200",
    description: "Manages users, permissions and system controls",
  },

  // HEAD OF LEGAL
  HOD_LEGAL: {
    label: "Head of Legal",
    icon: Scale,
    color: "text-purple-700 bg-purple-100 border border-purple-200",
    description: "Oversees all litigation and legal operations in all regions",
  },

  // REGIONAL LEGAL
  REGIONAL_LEGAL_OFFICER: {
    label: "Regional Legal Officer",
    icon: Building2,
    color: "text-blue-700 bg-blue-100 border border-blue-200",
    description: "Coordinates legal matters within assigned region",
  },

  // LEGAL OFFICER
  LEGAL_OFFICER: {
    label: "Legal Officer",
    icon: FileSearch,
    color: "text-emerald-700 bg-emerald-100 border border-emerald-200",
    description: "Handles case follow-ups, hearings and litigation",
  },

  // LEGAL CLERK
  LEGAL_CLERK: {
    label: "Legal Clerk",
    icon: Users,
    color: "text-amber-700 bg-amber-100 border border-amber-200",
    description: "Captures case records and manages documentation",
  },

  // CASE WORKFLOW OFFICER
  CASE_WORKFLOW_OFFICER: {
    label: "Case Workflow Officer",
    icon: Workflow,
    color: "text-cyan-700 bg-cyan-100 border border-cyan-200",
    description: "Manages case progress and workflow assignments",
  },

  // CASE RECORDS OFFICER
  CASE_RECORDS_OFFICER: {
    label: "Case Records Officer",
    icon: FileCheck2,
    color: "text-green-700 bg-green-100 border border-green-200",
    description: "Maintains and updates case records and documentation",
  },
}

/**
 * DEFAULT UI
 * Used for dynamically created/custom roles
 */
export const DEFAULT_ROLE_UI: RoleUI = {
  label: "Custom Role",
  icon: UserCog,
  color: "text-gray-700 bg-gray-100 border border-gray-200",
  description: "Custom system role",
}

/**
 * Helper
 */
export const getRoleUI = (roleName?: string): RoleUI => {

  if (!roleName) {
    return DEFAULT_ROLE_UI
  }

  return (
    ROLE_UI_MAP[roleName] || {
      ...DEFAULT_ROLE_UI,

      // convert CUSTOM_MANAGER -> Custom Manager
      label: roleName
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, l => l.toUpperCase()),
    }
  )
}