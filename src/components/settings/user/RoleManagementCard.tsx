"use client"

import { useState } from "react"

import ConfirmModal from "@/components/ui/ConfirmModal"
import { useToast } from "@/components/ui/Toast"

import {
  ShieldCheck,
  ChevronDown,
} from "lucide-react"

import {
  getRoleUI,
  ROLE_UI_MAP,
} from "@/lib/helper/role-ui"

export default function RoleManagementCard({
  user,
  onUpdated,
}: any) {
  const toast = useToast()

  const currentRole = user.user_roles?.[0]?.role?.name || ""
  const [role, setRole] = useState(currentRole)
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<any>({})

  const roles = Object.keys(ROLE_UI_MAP)
  const selectedRole = getRoleUI(role)

  // ------------------------
  // VALIDATION
  // ------------------------
  const validate = () => {
    const newErrors: any = {}

    if (!role) {
      newErrors.role =
        "Role is required"
    }

    setErrors(newErrors)

    return (
      Object.keys(newErrors).length ===
      0
    )
  }

  // ------------------------
  // UPDATE ROLE
  // ------------------------
  const handleUpdate =
    async () => {
      if (!validate()) return

      try {
        setLoading(true)

        const res = await fetch(
          `/api/settings/users/upgrade-role/${user.user_id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              role,
            }),
          }
        )

        const data =
          await res.json()

        if (!res.ok) {
          throw new Error(
            data.error ||
              "Failed to update role"
          )
        }

        toast(
          "Role updated successfully",
          "success"
        )

        onUpdated?.()

        setOpen(false)
      } catch (err: any) {
        toast(
          err.message ||
            "Update failed",
          "error"
        )
      } finally {
        setLoading(false)
      }
    }

  return (
    <div className="bg-white rounded-2xl space-y-6">
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700">
          Select Role
        </label>

        <div className="relative">
          <select
            value={role}
            onChange={(e) =>
              setRole(
                e.target.value
              )
            }
            className="w-full appearance-none rounded-xl border border-gray-300 bg-white px-4 py-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#546512]"
          >
            {roles.map((r) => {
              const roleUI =
                getRoleUI(r)

              return (
                <option
                  key={r}
                  value={r}
                >
                  {
                    roleUI.label
                  }
                </option>
              )
            })}
          </select>

          <ChevronDown
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>

        {errors.role && (
          <p className="text-xs text-red-500">
            {
              errors.role
            }
          </p>
        )}
      </div>

      {/* ROLE PREVIEW */}
      <div
        className={`rounded-2xl p-5 ${selectedRole.color}`}
      >
        <div className="flex items-start gap-4">

          <div className="mt-1">
            <selectedRole.icon
              size={22}
            />
          </div>

          <div>
            <h3 className="font-semibold text-sm">
              {
                selectedRole.label
              }
            </h3>

            <p className="text-xs mt-1 opacity-80 leading-relaxed">
              {
                selectedRole.description
              }
            </p>
          </div>

        </div>
      </div>

      {/* CURRENT ROLE */}
      <div className="bg-gray-50 border rounded-xl p-4">
        <p className="text-xs text-gray-500 uppercase mb-2">
          Current Role
        </p>

        <p className="font-medium text-gray-800">
          {
            getRoleUI(
              currentRole
            ).label
          }
        </p>
      </div>

      {/* ACTION */}
      <button
        onClick={() =>
          setOpen(true)
        }
        disabled={
          role ===
          currentRole
        }
        className="w-full rounded-xl bg-[#546512] py-3 text-sm font-medium text-white hover:bg-[#43510f] transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        Update Role
      </button>

      {/* CONFIRM MODAL */}
      <ConfirmModal
        open={open}
        onClose={() =>
          setOpen(false)
        }
        onConfirm={
          handleUpdate
        }
        title="Update User Role"
        description={`Are you sure you want to assign "${selectedRole.label}" to this user?`}
        confirmText="Update Role"
        variant="primary"
        loading={loading}
      />

    </div>
  )
}