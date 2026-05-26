"use client"

import {
  Wallet,
  User,
  Landmark,
  MapPin,
  Shield,
} from "lucide-react"

export default function CaseSidebar({ data }: any) {

  return (
    <div className="space-y-5">

      {/* ASSIGNMENT */}
      <div className="bg-white border rounded-2xl p-5">

        <div className="flex items-center gap-3 mb-4">

          <User size={18} className="text-[#546512]" />

          <h3 className="font-semibold text-gray-800">
            Assignment
          </h3>

        </div>

        <div className="space-y-4 text-sm">

          <div>
            <p className="text-gray-400">
              Assigned Officer
            </p>

            <p className="font-medium text-gray-800 mt-1">
              {data.assignedTo?.full_name || "-"}
            </p>
          </div>

        </div>

      </div>

      {/* FINANCIAL */}
      <div className="bg-white border rounded-2xl p-5">

        <div className="flex items-center gap-3 mb-4">

          <Wallet size={18} className="text-[#546512]" />

          <h3 className="font-semibold text-gray-800">
            Financial Exposure
          </h3>

        </div>

        <div className="space-y-4">

          <Metric
            label="Claimed"
            value={data.financial?.amount_claimed}
          />

          <Metric
            label="Awarded"
            value={data.financial?.amount_awarded}
          />

          <Metric
            label="Costs"
            value={data.financial?.costs}
          />

          <Metric
            label="Savings"
            value={data.financial?.saving}
            green
          />

        </div>

      </div>

    </div>
  )
}

function Metric({
  label,
  value,
  green,
}: any) {

  return (
    <div className="flex items-center justify-between">

      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p
        className={`text-sm font-semibold ${
          green
            ? "text-green-700"
            : "text-gray-800"
        }`}
      >
        KES {Number(value || 0).toLocaleString()}
      </p>

    </div>
  )
}