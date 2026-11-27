"use client"

import { useState } from "react"

import {
  Wallet,
  Landmark,
  Scale,
  BadgeDollarSign,
  TrendingUp,
  Calculator,
  Pencil,
  Save,
  X,
} from "lucide-react"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"

type Financials = {
  financial_id: number
  amount_claimed?: number
  amount_awarded?: number
  costs?: number
  saving?: number
}

type Props = {
  financial: Financials
  onSave: (
    financial_id: number,
    payload: {
      amount_claimed?: number
      amount_awarded?: number
      costs?: number
    }
  ) => Promise<void>
}

export default function CaseFinancials({
  financial,
  onSave,
}: Props) {
  const { can } = usePermissions()
  const [editMode, setEditMode] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    amount_claimed: financial?.amount_claimed || 0,
    amount_awarded: financial?.amount_awarded || 0,
    costs: financial?.costs || 0,
    saving: financial?.saving || 0,
  })

  async function handleSave() {

    try {

      setSubmitting(true)

      await onSave(financial.financial_id, form)

      setEditMode(false)

    } catch (error) {

      console.error(error)

    } finally {

      setSubmitting(false)
    }
  }

  function updateField(
    field: keyof Financials,
    value: string
  ) {

    setForm(prev => ({
      ...prev,
      [field]: Number(value || 0),
    }))
  }

  const claimed = Number(form.amount_claimed || 0)
  const awarded = Number(form.amount_awarded || 0)
  const costs = Number(form.costs || 0)
  const saving = claimed - awarded - costs

  const totalLiability = claimed
  const totalRecovery = awarded
  const netExposure = claimed - awarded
  const computedSaving = saving
  const settlementRatio =
    claimed > 0
      ? ((awarded / claimed) * 100).toFixed(1)
      : "0.0"

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

          <div>

            <h2 className="text-2xl font-bold text-gray-900">
              Case Financials
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Manage litigation exposure, awards, settlements and legal financial records
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            {!editMode ? (
              can(PERMISSIONS.UPDATE_CASE) && (
              <button
                onClick={() => setEditMode(true)}
                className="h-11 px-5 rounded-2xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 cursor-pointer"
              >

                <Pencil size={18} />

                Edit Financials

              </button>
              )

            ) : (

              <>
                <button
                  onClick={() => {
                    setForm({
                      amount_claimed: financial?.amount_claimed || 0,
                      amount_awarded: financial?.amount_awarded || 0,
                      costs: financial?.costs || 0,
                      saving: financial?.saving || 0,
                    })

                    setEditMode(false)
                  }}
                  className="h-11 px-5 rounded-2xl border border-gray-300 bg-white hover:bg-gray-50 transition flex items-center gap-2 cursor-pointer"
                >

                  <X size={18} />

                  Cancel

                </button>

                <button
                  onClick={handleSave}
                  disabled={submitting}
                  className="h-11 px-5 rounded-2xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >

                  <Save size={18} />

                  {submitting ? "Saving..." : "Save Changes"}

                </button>
              </>
            )}

          </div>

        </div>

      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <SummaryCard
          label="Amount Claimed"
          value={form.amount_claimed || 0}
          icon={AlertIcon}
          color="red"
        />

        <SummaryCard
          label="Amount Awarded"
          value={form.amount_awarded || 0}
          icon={Landmark}
          color="orange"
        />

        <SummaryCard
          label="KWS Savings"
          value={form.saving || 0}
          icon={TrendingUp}
          color="green"
        />

        <SummaryCard
          label="Legal Costs"
          value={form.costs || 0}
          icon={BadgeDollarSign}
          color="blue"
        />

      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="flex items-center gap-3">

              <div className="w-12 h-12 rounded-2xl bg-[#546512]/10 flex items-center justify-center">

                <Wallet
                  size={22}
                  className="text-[#546512]"
                />

              </div>

              <div>

                <h3 className="text-lg font-semibold text-gray-900">
                  Financial Breakdown
                </h3>

                <p className="text-sm text-gray-500">
                  Litigation costs, awards and compensation records
                </p>

              </div>

            </div>

          </div>

          <div className="p-6 grid md:grid-cols-2 gap-5">

            <FinanceInput
              label="Amount Claimed"
              value={form.amount_claimed}
              editMode={editMode}
              onChange={(v: any) => updateField("amount_claimed", v)}
            />

            <FinanceInput
              label="Amount Awarded"
              value={form.amount_awarded}
              editMode={editMode}
              onChange={(v: any) => updateField("amount_awarded", v)}
            />

            <FinanceInput
              label="Legal Costs"
              value={form.costs}
              editMode={editMode}
              onChange={(v: any) => updateField("costs", v)}
            />

          </div>

        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">

          {/* ANALYTICS */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">

            <div className="px-6 py-5 border-b border-gray-200">

              <div className="flex items-center gap-3">

                <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">

                  <Calculator
                    size={22}
                    className="text-blue-700"
                  />

                </div>

                <div>

                  <h3 className="text-lg font-semibold text-gray-900">
                    Financial Analytics
                  </h3>

                  <p className="text-sm text-gray-500">
                    Litigation financial insights
                  </p>

                </div>

              </div>

            </div>

            <div className="p-6 space-y-5">

              <AnalyticsItem
                label="Total Liability"
                value={totalLiability}
                danger
              />

              <AnalyticsItem
                label="Total Recovery"
                value={totalRecovery}
                success
              />

              <AnalyticsItem
                label="Net Exposure"
                value={netExposure}
              />

              <AnalyticsItem
                label="Settlement Ratio"
                value={`${settlementRatio}%`}
              />

            </div>

          </div>

          {/* SAVINGS */}
          <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl p-6 text-white shadow-lg">

            <div className="flex items-center gap-3">

              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">

                <TrendingUp size={22} />

              </div>

              <div>

                <p className="text-sm text-green-100">
                  Total KWS Savings
                </p>

                <h3 className="text-3xl font-bold mt-1">
                  KES {(computedSaving || 0).toLocaleString()}
                </h3>

              </div>

            </div>

            <p className="mt-5 text-sm text-green-100 leading-relaxed">
              Savings generated through successful litigation defense,
              negotiations and reduced compensation exposure.
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

/* ================= SUMMARY CARD ================= */

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
}: any) {

  const colors: any = {
    red: "bg-red-100 text-red-700",
    orange: "bg-orange-100 text-orange-700",
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
  }

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-sm">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-sm text-gray-500">
            {label}
          </p>

          <h3 className="text-2xl font-bold text-gray-900 mt-3">
            KES {Number(value || 0).toLocaleString()}
          </h3>

        </div>

        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>

          <Icon size={22} />

        </div>

      </div>

    </div>
  )
}

/* ================= INPUT ================= */

function FinanceInput({
  label,
  value,
  editMode,
  onChange,
}: any) {

  return (
    <div className="border border-gray-200 border-gray-200 rounded-2xl p-5">

      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        {label}
      </p>

      {editMode ? (

        <div className="mt-3 relative">

          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            KES
          </span>

          <input
            type="number"
            value={value || 0}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-12 rounded-xl border border-gray-300 pl-14 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#546512]"
          />

        </div>

      ) : (

        <h3 className="text-2xl font-bold text-gray-900 mt-3">
          KES {Number(value || 0).toLocaleString()}
        </h3>

      )}

    </div>
  )
}

/* ================= ANALYTICS ================= */

function AnalyticsItem({
  label,
  value,
  success,
  danger,
}: any) {

  return (
    <div className="flex items-center justify-between">

      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p
        className={`font-semibold ${success
          ? "text-green-700"
          : danger
            ? "text-red-700"
            : "text-gray-900"
          }`}
      >
        {typeof value === "number"
          ? `KES ${value.toLocaleString()}`
          : value}
      </p>

    </div>
  )
}

/* ================= ALERT ICON ================= */

function AlertIcon(props: any) {
  return (
    <Scale {...props} />
  )
}