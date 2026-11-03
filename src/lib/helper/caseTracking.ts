import type { case_activity_tbl, case_expense_tbl } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import {
  ACTIVITY_STATUSES,
  ACTIVITY_TYPES,
  EXPENSE_STATUSES,
  EXPENSE_TYPES,
} from "@/lib/constants/caseTracking"

// Prisma makes String columns VARCHAR(191) on MySQL. Longer text would fail
// in the database, so it is refused here with a clear message.
const MAX_VARCHAR = 191

type Parse<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; field?: string }

const fail = (message: string, field?: string) =>
  ({ ok: false, message, field }) as const

/** trimmed text, or null when empty */
const clean = (value: unknown) => {
  const text = String(value ?? "").trim()

  return text || null
}

/** null = empty, undefined = not a valid date, otherwise the date */
const toDate = (value: unknown): Date | null | undefined => {
  if (value === null || value === undefined || value === "") return null

  const date = new Date(String(value))

  return isNaN(date.getTime()) ? undefined : date
}

// -----------------------------------
// ACTIVITIES
// -----------------------------------

export type ActivityInput = {
  activity_title: string
  activity_type: string
  activity_status: string
  description: string | null
  scheduled_at: Date | null
  completed_at: Date | null
  location: string | null
  outcome: string | null
  remarks: string | null
}

export function parseActivityBody(body: any): Parse<ActivityInput> {

  const activity_title = clean(body?.activity_title)

  if (!activity_title) return fail("Title is required", "activity_title")

  if (activity_title.length > MAX_VARCHAR) {
    return fail("Title is too long", "activity_title")
  }

  const activity_type = String(body?.activity_type ?? "")

  if (!ACTIVITY_TYPES.includes(activity_type)) {
    return fail("Select an activity type", "activity_type")
  }

  const activity_status = String(body?.activity_status || "UPCOMING")

  if (!ACTIVITY_STATUSES.includes(activity_status)) {
    return fail("Select a valid status", "activity_status")
  }

  const scheduled = toDate(body?.scheduled_at)

  if (scheduled === undefined) {
    return fail("Invalid date and time", "scheduled_at")
  }

  // something "upcoming" needs a date, otherwise it cannot be scheduled
  if (activity_status === "UPCOMING" && !scheduled) {
    return fail(
      "A scheduled date is required for an upcoming activity",
      "scheduled_at"
    )
  }

  // completed_at only exists for completed activities
  let completed_at: Date | null = null

  if (activity_status === "COMPLETED") {
    const completed = toDate(body?.completed_at)

    if (completed === undefined) {
      return fail("Invalid completion date", "completed_at")
    }

    completed_at = completed ?? new Date()
  }

  const location = clean(body?.location)

  if (location && location.length > MAX_VARCHAR) {
    return fail("Location is too long", "location")
  }

  return {
    ok: true,
    data: {
      activity_title,
      activity_type,
      activity_status,
      description: clean(body?.description),
      scheduled_at: scheduled,
      completed_at,
      location,
      outcome: clean(body?.outcome),
      remarks: clean(body?.remarks),
    },
  }
}

// -----------------------------------
// EXPENSES
// -----------------------------------

export type ExpenseInput = {
  expense_title: string
  expense_type: string
  status: string
  // kept as text so no precision is lost on the way to Decimal(12,2)
  amount: string
  expense_date: Date
  description: string | null
  payee_name: string | null
  payment_ref: string | null
  receipt_number: string | null
  receipt_url: string | null
  remarks: string | null
}

export function parseExpenseBody(body: any): Parse<ExpenseInput> {

  const expense_title = clean(body?.expense_title)

  if (!expense_title) return fail("Title is required", "expense_title")

  if (expense_title.length > MAX_VARCHAR) {
    return fail("Title is too long", "expense_title")
  }

  const expense_type = String(body?.expense_type ?? "")

  if (!EXPENSE_TYPES.includes(expense_type)) {
    return fail("Select an expense type", "expense_type")
  }

  const status = String(body?.status || "PENDING")

  if (!EXPENSE_STATUSES.includes(status)) {
    return fail("Select a valid status", "status")
  }

  // Decimal(12,2): up to 10 digits before the point and 2 after
  const amount = String(body?.amount ?? "").replace(/,/g, "").trim()

  if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    return fail(
      "Enter an amount greater than zero, with at most 2 decimals",
      "amount"
    )
  }

  const dateText = String(body?.expense_date ?? "").trim()
  const expense_date = new Date(`${dateText}T00:00:00.000Z`)

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText) || isNaN(expense_date.getTime())) {
    return fail("Expense date is required", "expense_date")
  }

  const short = (key: string, label: string) => {
    const value = clean(body?.[key])

    if (value && value.length > MAX_VARCHAR) {
      return { error: fail(`${label} is too long`, key) }
    }

    return { value }
  }

  const payee = short("payee_name", "Payee name")
  const ref = short("payment_ref", "Payment reference")
  const receipt = short("receipt_number", "Receipt number")
  const link = short("receipt_url", "Receipt link")

  for (const part of [payee, ref, receipt, link]) {
    if ("error" in part && part.error) return part.error
  }

  // only web links, so nothing like javascript: can be saved
  const receipt_url = link.value ?? null

  if (receipt_url) {
    try {
      const url = new URL(receipt_url)

      if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error()
    } catch {
      return fail("Enter a valid web link (http or https)", "receipt_url")
    }
  }

  return {
    ok: true,
    data: {
      expense_title,
      expense_type,
      status,
      amount,
      expense_date,
      description: clean(body?.description),
      payee_name: payee.value ?? null,
      payment_ref: ref.value ?? null,
      receipt_number: receipt.value ?? null,
      receipt_url,
      remarks: clean(body?.remarks),
    },
  }
}

// -----------------------------------
// RESPONSES
// -----------------------------------

/** user_id (as text) -> full name, for "created by" and "recorded by" */
export async function userNameMap(ids: bigint[]) {
  const unique = Array.from(new Set(ids.map((id) => id.toString()))).map(
    (id) => BigInt(id)
  )

  if (unique.length === 0) return {} as Record<string, string>

  const users = await prisma.user_tbl.findMany({
    where: { user_id: { in: unique } },
    select: { user_id: true, full_name: true },
  })

  return Object.fromEntries(
    users.map((u) => [u.user_id.toString(), u.full_name])
  ) as Record<string, string>
}

export function serializeActivity(
  a: case_activity_tbl,
  names: Record<string, string>
) {
  return {
    activity_id: a.activity_id.toString(),
    activity_title: a.activity_title,
    description: a.description,
    activity_type: a.activity_type,
    activity_status: a.activity_status,
    scheduled_at: a.scheduled_at,
    completed_at: a.completed_at,
    location: a.location,
    outcome: a.outcome,
    remarks: a.remarks,
    created_by_name: names[a.created_by.toString()] ?? null,
    created_at: a.created_at,
  }
}

export function serializeExpense(
  e: case_expense_tbl,
  names: Record<string, string>
) {
  return {
    expense_id: e.expense_id.toString(),
    expense_title: e.expense_title,
    description: e.description,
    expense_type: e.expense_type,
    status: e.status,
    amount: e.amount.toNumber(),
    expense_date: e.expense_date,
    payee_name: e.payee_name,
    payment_ref: e.payment_ref,
    receipt_number: e.receipt_number,
    receipt_url: e.receipt_url,
    remarks: e.remarks,
    recorded_by_name: names[e.recorded_by.toString()] ?? null,
    created_at: e.created_at,
  }
}