"use client"

import {
  Shield,
  Users,
  LockKeyhole,
  BriefcaseBusiness
} from "lucide-react"

export default function RoleStats({ roles }: any) {

  const totalRoles = roles?.length || 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

      <div className="bg-white border rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">
              Total Roles
            </p>

            <h2 className="font-bold mt-2 text-gray-900">
              {totalRoles}
            </h2>
          </div>

          <div className="w-12 h-12 rounded-xl bg-[#546512]/10 flex items-center justify-center text-[#546512]">
            <Shield size={22} />
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">
              Legal Roles
            </p>

            <h2 className="font-bold mt-2 text-gray-900">
              4
            </h2>
          </div>

          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <BriefcaseBusiness size={22} />
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">
              System Access
            </p>

            <h2 className="font-bold mt-2 text-gray-900">
              Active
            </h2>
          </div>

          <div className="w-12 h-12 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
            <LockKeyhole size={22} />
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">
              User Assignments
            </p>

            <h2 className="font-bold mt-2 text-gray-900">
              Managed
            </h2>
          </div>

          <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
            <Users size={22} />
          </div>
        </div>
      </div>

    </div>
  )
}