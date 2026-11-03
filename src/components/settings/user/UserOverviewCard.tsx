"use client"

import { useState } from "react"
import { useToast } from "@/components/ui/Toast"
import { useRouter } from "next/navigation"

import {
  User,
  Mail,
  ShieldCheck,
  Circle,
  MapPin,
  X,
  Pencil,
  Save,
} from "lucide-react"

import { ROLE_UI_MAP } from "@/lib/helper/role-ui"
import LocationSelector from "@/components/forms/LocationSelect"

import { usePermissions } from "@/hooks/usePermissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

export default function UserOverviewCard({
  user,
  onUpdated
}: any) {
  const { can } = usePermissions()

  const toast = useToast()
  const router = useRouter()

  const [editRegion, setEditRegion] = useState(false)
  const [saving, setSaving] = useState(false)
  const [locationData, setLocationData] = useState<any>(null)
  const canSave = locationData?.region_id && locationData?.station_id

  async function handleSave() {
    if (!canSave) {
      toast("Select region and station", "error")
      return
    }

    if (
      locationData.region_id ===
        user.region_id &&
      locationData.station_id ===
        user.station_id
    ) {
      toast("No changes made", "info")
      return
    }

    try {
      setSaving(true)

      const res = await fetch(
        `/api/settings/users/update-location/${user.user_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            locationData
          ),
        }
      )

      if (res.status === 401) {
        router.push(
          "/login?session-expire=true"
        )
        return
      }

      const data = await res.json()

      if (!res.ok) {
        throw new Error(
          data.error ||
            "Failed to update location"
        )
      }

      toast(
        "Location updated successfully",
        "success"
      )

      onUpdated?.()

      setEditRegion(false)
    } catch (err: any) {
      toast(
        err.message ||
          "Something went wrong",
        "error"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-6 col-span-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">

          <div className="w-12 h-12 rounded-full bg-[#546512]/10 text-[#546512] flex items-center justify-center text-lg font-semibold">
            {user.full_name?.charAt(0) ||
              "U"}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              {user.full_name}
            </h2>

            <p className="text-sm text-gray-500">
              @{user.username}
            </p>
          </div>

        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
            user.isActive
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          <Circle
            size={10}
            fill="currentColor"
          />

          {user.isActive
            ? "Active"
            : "Inactive"}
        </span>

      </div>

      {/* DETAILS */}
      <div className="grid md:grid-cols-2 gap-5">

        <Detail
          icon={<User size={16} />}
          label="Full Name"
          value={user?.full_name}
        />

        <Detail
          icon={<Mail size={16} />}
          label="Email"
          value={user.email}
        />

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 md:col-span-2">

          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <ShieldCheck size={16} />
            Roles
          </div>

          <div className="flex flex-wrap gap-2">

            {user.user_roles?.map(
              (ur: any) => {
                const roleUI =
                  ROLE_UI_MAP[
                    ur.role.name
                  ]

                const Icon =
                  roleUI?.icon

                return (
                  <span
                    key={
                      ur.role.role_id
                    }
                    className={`flex items-center gap-1 text-xs px-3 py-1 rounded-full ${roleUI?.color}`}
                  >
                    {Icon && (
                      <Icon
                        size={14}
                      />
                    )}

                    {roleUI?.label}
                  </span>
                )
              }
            )}

          </div>

        </div>

      </div>

      {/* LOCATION */}
      <div className="border border-gray-200 rounded-xl p-4">

        <div className="flex justify-between items-center mb-3">

          <label className="text-sm flex items-center gap-2">
            <MapPin size={16} />
            Region & Station
          </label>

          {can(
            PERMISSIONS.UPDATE_USER
          ) && (
            <button
              onClick={() =>
                setEditRegion(
                  !editRegion
                )
              }
            >
              {editRegion ? (
                <X size={16} className="text-red-500 cursor-pointer" />
              ) : (
                <Pencil size={16} className="text-[#546512] cursor-pointer" />
              )}
            </button>
          )}

        </div>

        {!editRegion ? (
          <input
            disabled
            value={`${user?.region?.region_name || ""} / ${user?.station?.station_name || ""}`}
            className="bg-[#f4f6ea] border border-[#dbe3b0] text-[#546512] text-sm px-3 py-2 rounded-md w-full"
          />
        ) : (
          <div className="space-y-4">

            <LocationSelector
              label=""
              initialRegionId={
                user?.region_id
              }
              initialStationId={
                user?.station_id
              }
              onChange={(
                val
              ) =>
                setLocationData(
                  val
                )
              }
            />

            {canSave && (
            <button
              onClick={handleSave}
              disabled={
                !canSave ||
                saving
              }
              className="flex items-center gap-2 bg-[#546512] text-white px-4 py-2 rounded-md cursor-pointer"
            >
              <Save size={16} />

              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>
            )}

          </div>
        )}

      </div>

    </div>
  )
}

function Detail({
  icon,
  label,
  value,
}: any) {
  return (
    <div className="flex items-start gap-3 bg-gray-50 border border-gray-200 rounded-xl p-4">
      <div className="text-gray-500 mt-1">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500">
          {label}
        </p>
        <p className="text-sm font-medium text-gray-800">
          {value || "-"}
        </p>
      </div>
    </div>
  )
}