"use client"

// components/cases/CaseExpenses.tsx
//
// Every cost of the case, from registration until it is closed. Goes in the
// Financials tab, under the amounts.
//   <CaseExpenses casePublicId={id} readOnly={!canEdit} closed={isClosed} />
// closed = the case is closed: expenses can still be read, not changed.

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Receipt,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  ChevronDown,
  Type,
  Banknote,
  CalendarClock,
  UserRound,
  Hash,
  Link2,
  Lock,
  ExternalLink,
} from "lucide-react"

import FormModal from "@/components/forms/FormModal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"
import { TableRowsSkeleton } from "@/components/ui/TableSkeleton"
import { useToast } from "@/components/ui/Toast"
import { formatText } from "@/lib/helper/formatText"
import {
  EXPENSE_STATUSES,
  EXPENSE_TYPES,
} from "@/lib/constants/caseTracking"

type Expense = {
  expense_id: string
  expense_title: string
  description: string | null
  expense_type: string
  status: string
  amount: number
  expense_date: string
  payee_name: string | null
  payment_ref: string | null
  receipt_number: string | null
  receipt_url: string | null
  remarks: string | null
  recorded_by_name: string | null
}

type Totals = {
  total: number
  pending: number
  approved: number
  paid: number
  rejected: number
  count: number
}

type Props = {
  casePublicId: string
  readOnly?: boolean
  // the case is closed: no adding, editing or deleting
  closed?: boolean
  onChanged?: () => void
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-blue-100 text-blue-700",
  PAID: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-600",
}

// Amounts are shown in Kenya shillings
const money = (value: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(value)

export default function CaseExpenses({
  casePublicId,
  readOnly = false,
  closed = false,
  onChanged,
}: Props) {

  const router = useRouter()
  const toast = useToast()

  const canChange = !readOnly && !closed

  const [expenses, setExpenses] = useState<Expense[]>([])
  const [totals, setTotals] = useState<Totals | null>(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: "", type: "" })

  const [modal, setModal] = useState<{
    open: boolean
    editing: Expense | null
  }>({ open: false, editing: null })

  const [toDelete, setToDelete] = useState<Expense | null>(null)
  const [deleting, setDeleting] = useState(false)

  const baseUrl = `/api/cases/details/${casePublicId}/expenses`

  // silent = keep the rows on screen while reloading (after a change)
  const fetchExpenses = async (silent = false) => {
    try {
      if (!silent) setLoading(true)

      const params = new URLSearchParams({
        status: filters.status,
        expense_type: filters.type,
      })

      const res = await fetch(`${baseUrl}?${params}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to load expenses", "error")
        return
      }

      setExpenses(data.data)
      setTotals(data.totals)

    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExpenses()
  }, [casePublicId, filters.status, filters.type])

  const refresh = async () => {
    await fetchExpenses(true)
    onChanged?.()
  }

  const deleteExpense = async () => {

    if (!toDelete) return

    try {

      setDeleting(true)

      const res = await fetch(`${baseUrl}/${toDelete.expense_id}`, {
        method: "DELETE",
      })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to delete expense", "error")
        return
      }

      toast(data.message, "success")

      await refresh()

    } catch (error) {

      console.error(error)
      toast("Failed to delete expense", "error")

    } finally {

      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <div className="bg-white border rounded-2xl overflow-hidden">

      {/* HEADER */}
      <div className="border-b px-6 py-4 bg-[#f8f8f3] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2">
          <Receipt size={18} className="text-[#546512]" />
          <div>
            <h2 className="font-semibold text-gray-800">Expenses</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Every cost incurred on this case until it is closed.
            </p>
          </div>
        </div>

        {canChange && (
          <button
            type="button"
            onClick={() => setModal({ open: true, editing: null })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white bg-[#546512] hover:bg-[#46530f] transition cursor-pointer"
          >
            <Plus size={16} />
            Record Expense
          </button>
        )}
      </div>

      {closed && (
        <div className="flex items-center gap-2 px-6 py-3 text-sm text-amber-700 bg-amber-50 border-b border-amber-200">
          <Lock size={14} />
          This case is closed. Reopen it to record or change expenses.
        </div>
      )}

      {/* TOTALS (always for the whole case, not the filtered rows) */}
      <div className="px-6 py-5 border-b border-gray-200 grid grid-cols-2 xl:grid-cols-4 gap-4">
        <TotalCard label="Total Incurred" value={totals?.total} highlight />
        <TotalCard label="Pending" value={totals?.pending} />
        <TotalCard label="Approved" value={totals?.approved} />
        <TotalCard label="Paid" value={totals?.paid} />
      </div>

      {!!totals?.rejected && (
        <p className="px-6 pt-3 text-xs text-gray-500">
          Rejected claims of {money(totals.rejected)} are not included in the
          total.
        </p>
      )}

      {/* FILTERS */}
      <div className="px-6 py-4 border-b border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-2">

        <div className="relative">
          <select
            value={filters.type}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, type: e.target.value }))
            }
            className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
          >
            <option value="">All Types</option>
            {EXPENSE_TYPES.map((type) => (
              <option key={type} value={type}>{formatText(type)}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
          >
            <option value="">All Status</option>
            {EXPENSE_STATUSES.map((status) => (
              <option key={status} value={status}>{formatText(status)}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        <div>
          <button
            type="button"
            onClick={() => setFilters({ status: "", type: "" })}
            className="border border-gray-300 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition cursor-pointer"
          >
            <RotateCcw size={16} />
          </button>
        </div>

      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#f8f8f3] border-b border-gray-200">
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 font-semibold">Expense</th>
              <th className="px-6 py-4 font-semibold text-right">Amount</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Reference</th>
              {canChange && (
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <TableRowsSkeleton
                rows={4}
                columns={[
                  { type: "text", width: "w-24" },
                  { type: "avatar" },
                  { type: "text", width: "w-24" },
                  { type: "badge" },
                  { type: "text", width: "w-32" },
                  ...(canChange ? [{ type: "actions" as const }] : []),
                ]}
              />

            ) : expenses.length === 0 ? (

              <tr>
                <td
                  colSpan={canChange ? 6 : 5}
                  className="px-6 py-14 text-center text-sm text-gray-400"
                >
                  No expenses recorded
                </td>
              </tr>

            ) : (

              expenses.map((expense) => (

                <tr
                  key={expense.expense_id}
                  className="border-b border-gray-100 align-top hover:bg-[#fafaf7] transition"
                >

                  <td className="px-6 py-5 text-sm text-gray-700 whitespace-nowrap">
                    {new Date(expense.expense_date).toLocaleDateString(
                      undefined,
                      { timeZone: "UTC" }
                    )}
                  </td>

                  <td className="px-6 py-5">
                    <p className="font-medium text-gray-800 text-sm">
                      {expense.expense_title}
                    </p>
                    <span className="inline-flex mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-700">
                      {formatText(expense.expense_type)}
                    </span>
                    {expense.payee_name && (
                      <p className="text-xs text-gray-500 mt-1.5">
                        Paid to {expense.payee_name}
                      </p>
                    )}
                    {expense.recorded_by_name && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        Recorded by {expense.recorded_by_name}
                      </p>
                    )}
                  </td>

                  <td className="px-6 py-5 text-sm font-semibold text-gray-800 text-right whitespace-nowrap">
                    {money(expense.amount)}
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[expense.status] ?? "bg-gray-100 text-gray-700"}`}
                    >
                      {formatText(expense.status)}
                    </span>
                  </td>

                  <td className="px-6 py-5 text-xs text-gray-600 space-y-1">
                    {expense.payment_ref && <p>Payment: {expense.payment_ref}</p>}
                    {expense.receipt_number && <p>Receipt: {expense.receipt_number}</p>}
                    {expense.receipt_url && (
                      <a
                        href={expense.receipt_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#546512] hover:underline"
                      >
                        <ExternalLink size={12} />
                        View receipt
                      </a>
                    )}
                  </td>

                  {canChange && (
                    <td className="px-6 py-5">
                      <div className="flex justify-end items-center gap-2">

                        <button
                          type="button"
                          title="Edit expense"
                          onClick={() => setModal({ open: true, editing: expense })}
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition cursor-pointer"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete expense"
                          onClick={() => setToDelete(expense)}
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>
                  )}

                </tr>

              ))
            )}

          </tbody>
        </table>
      </div>

      {canChange && (
        <>
          <ExpenseFormModal
            open={modal.open}
            editing={modal.editing}
            baseUrl={baseUrl}
            onClose={() => setModal({ open: false, editing: null })}
            onSaved={refresh}
          />

          <ConfirmModal
            open={!!toDelete}
            onClose={() => {
              if (!deleting) setToDelete(null)
            }}
            onConfirm={deleteExpense}
            loading={deleting}
            variant="danger"
            title="Delete Expense"
            description={`Are you sure you want to delete "${toDelete?.expense_title ?? "this expense"}" (${toDelete ? money(toDelete.amount) : ""})? This action cannot be undone.`}
            confirmText="Delete Expense"
          />
        </>
      )}

    </div>
  )
}

function TotalCard({
  label,
  value,
  highlight = false,
}: {
  label: string
  value?: number
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${highlight ? "bg-[#546512]/10 border-[#546512]/30" : "bg-[#fafbf7]"}`}
    >
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className="font-bold text-[#1f2937] mt-1 text-lg">
        {value === undefined ? "-" : money(value)}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Record / edit form
// ---------------------------------------------------------------------------

type FormState = {
  expense_title: string
  expense_type: string
  amount: string
  expense_date: string
  status: string
  payee_name: string
  payment_ref: string
  receipt_number: string
  receipt_url: string
  description: string
  remarks: string
}

const EMPTY: FormState = {
  expense_title: "",
  expense_type: "",
  amount: "",
  expense_date: "",
  status: "PENDING",
  payee_name: "",
  payment_ref: "",
  receipt_number: "",
  receipt_url: "",
  description: "",
  remarks: "",
}

function ExpenseFormModal({
  open,
  editing,
  baseUrl,
  onClose,
  onSaved,
}: {
  open: boolean
  editing: Expense | null
  baseUrl: string
  onClose: () => void
  onSaved: () => void
}) {

  const router = useRouter()
  const toast = useToast()

  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  // fill the form each time the modal opens
  useEffect(() => {
    if (!open) return

    setErrors({})

    if (editing) {
      setForm({
        expense_title: editing.expense_title,
        expense_type: editing.expense_type,
        amount: String(editing.amount),
        expense_date: editing.expense_date.slice(0, 10),
        status: editing.status,
        payee_name: editing.payee_name ?? "",
        payment_ref: editing.payment_ref ?? "",
        receipt_number: editing.receipt_number ?? "",
        receipt_url: editing.receipt_url ?? "",
        description: editing.description ?? "",
        remarks: editing.remarks ?? "",
      })
      return
    }

    setForm(EMPTY)
  }, [open, editing])

  const change = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: "" }))
  }

  const validate = () => {

    const next: Record<string, string> = {}

    if (!form.expense_title.trim()) next.expense_title = "Title is required"
    if (!form.expense_type) next.expense_type = "Select an expense type"
    if (!form.expense_date) next.expense_date = "Expense date is required"

    const amount = form.amount.replace(/,/g, "").trim()

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      next.amount = "Enter an amount greater than zero, with at most 2 decimals"
    }

    setErrors(next)

    return Object.keys(next).length === 0
  }

  const submit = async () => {

    if (!validate()) return

    try {

      setSaving(true)

      const res = await fetch(
        editing ? `${baseUrl}/${editing.expense_id}` : baseUrl,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            expense_title: form.expense_title.trim(),
            expense_type: form.expense_type,
            amount: form.amount.replace(/,/g, "").trim(),
            expense_date: form.expense_date,
            status: form.status,
            payee_name: form.payee_name.trim(),
            payment_ref: form.payment_ref.trim(),
            receipt_number: form.receipt_number.trim(),
            receipt_url: form.receipt_url.trim(),
            description: form.description.trim(),
            remarks: form.remarks.trim(),
          }),
        }
      )

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      // keep the modal open on errors so the user can fix the form
      if (!res.ok || !data.success) {

        if (data.field) {
          setErrors((prev) => ({ ...prev, [data.field]: data.message }))
        }

        toast(data.message || "Failed to save expense", "error")
        return
      }

      if (data.message === "No changes detected") {
        toast(data.message, "info")
        onClose()
        return
      }

      toast(data.message, "success")

      onClose()
      onSaved()

    } catch (error) {

      console.error(error)
      toast("Failed to save expense", "error")

    } finally {

      setSaving(false)
    }
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={submit}
      loading={saving}
      title={editing ? "Edit Expense" : "Record Expense"}
      description="Court fees, advocate fees, transport, accommodation, witnesses and other costs."
      icon={Receipt}
      submitText={editing ? "Save Changes" : "Record Expense"}
      size="lg"
    >

      <div className="grid md:grid-cols-2 gap-5">

        <div className="md:col-span-2">
          <Input
            label="Title"
            type="text"
            name="expense_title"
            value={form.expense_title}
            onChange={(e) => change("expense_title", e.target.value)}
            error={errors.expense_title}
            placeholder="e.g. Court filing fee"
            icon={Type}
          />
        </div>

        <div>
          <Select
            label="Expense Type"
            name="expense_type"
            value={form.expense_type}
            onChange={(e) => change("expense_type", e.target.value)}
            options={EXPENSE_TYPES.map((type) => ({
              label: formatText(type),
              value: type,
            }))}
          />
          {errors.expense_type && (
            <p className="text-xs text-red-600 mt-1.5">{errors.expense_type}</p>
          )}
        </div>

        <div>
          <Select
            label="Status"
            name="status"
            value={form.status}
            onChange={(e) => change("status", e.target.value)}
            options={EXPENSE_STATUSES.map((status) => ({
              label: formatText(status),
              value: status,
            }))}
          />
          {errors.status && (
            <p className="text-xs text-red-600 mt-1.5">{errors.status}</p>
          )}
        </div>

        <Input
          label="Amount (KES)"
          type="number"
          name="amount"
          value={form.amount}
          onChange={(e) => change("amount", e.target.value)}
          error={errors.amount}
          placeholder="0.00"
          icon={Banknote}
        />

        <Input
          label="Expense Date"
          type="date"
          name="expense_date"
          value={form.expense_date}
          onChange={(e) => change("expense_date", e.target.value)}
          error={errors.expense_date}
          icon={CalendarClock}
        />

        <Input
          label="Paid To (optional)"
          type="text"
          name="payee_name"
          value={form.payee_name}
          onChange={(e) => change("payee_name", e.target.value)}
          error={errors.payee_name}
          placeholder="Payee name"
          icon={UserRound}
        />

        <Input
          label="Payment Reference (optional)"
          type="text"
          name="payment_ref"
          value={form.payment_ref}
          onChange={(e) => change("payment_ref", e.target.value)}
          error={errors.payment_ref}
          placeholder="Transaction or voucher number"
          icon={Hash}
        />

        <Input
          label="Receipt Number (optional)"
          type="text"
          name="receipt_number"
          value={form.receipt_number}
          onChange={(e) => change("receipt_number", e.target.value)}
          error={errors.receipt_number}
          placeholder="Receipt number"
          icon={Receipt}
        />

        <Input
          label="Receipt Link (optional)"
          type="text"
          name="receipt_url"
          value={form.receipt_url}
          onChange={(e) => change("receipt_url", e.target.value)}
          error={errors.receipt_url}
          placeholder="https://..."
          icon={Link2}
        />

        <TextArea
          label="Description"
          value={form.description}
          onChange={(v) => change("description", v)}
          placeholder="What was this cost for?"
        />

        <TextArea
          label="Remarks"
          value={form.remarks}
          onChange={(v) => change("remarks", v)}
          placeholder="Anything else worth noting"
        />

      </div>

    </FormModal>
  )
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512]/30 focus:border-[#546512]"
      />
    </div>
  )
}