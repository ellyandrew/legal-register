import { NextResponse } from "next/server"
import type { CaseExpenseStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { authorizeCase, toBigInt } from "@/lib/helper/caseParties"
import { parseExpenseBody } from "@/lib/helper/caseTracking"

// app/api/cases/[id]/expenses/[expenseId]/route.ts
// [id] is the case public_id, [expenseId] is case_expense_tbl.expense_id
// Expenses cannot be changed or deleted once the case is closed.

type Ctx = { params: Promise<{ id: string; expenseId: string }> }

const money = (value: number) =>
  value.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const closedResponse = () =>
  NextResponse.json(
    {
      success: false,
      message: "This case is closed. Reopen it to change expenses",
    },
    { status: 409 }
  )

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const { id, expenseId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    if (auth.case_stage === "CLOSED" || auth.status === "CLOSED") {
      return closedResponse()
    }

    const expense_id = toBigInt(expenseId)

    if (!expense_id) {
      return NextResponse.json(
        { success: false, message: "Invalid expense" },
        { status: 400 }
      )
    }

    // the expense must belong to this case
    const existing = await prisma.case_expense_tbl.findFirst({
      where: { expense_id, case_id: auth.case_id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Expense not found" },
        { status: 404 }
      )
    }

    const parsed = parseExpenseBody(await req.json())

    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, message: parsed.message, field: parsed.field },
        { status: 400 }
      )
    }

    const { data } = parsed

    // What changed, for the activity log (status and amount matter most)
    const changes: string[] = []

    if (existing.expense_title !== data.expense_title) {
      changes.push(`title from "${existing.expense_title}" to "${data.expense_title}"`)
    }

    if (existing.expense_type !== data.expense_type) {
      changes.push(`type from ${formatText(existing.expense_type)} to ${formatText(data.expense_type)}`)
    }

    if (existing.amount.toNumber() !== Number(data.amount)) {
      changes.push(`amount from KES ${money(existing.amount.toNumber())} to KES ${money(Number(data.amount))}`)
    }

    if (existing.status !== data.status) {
      changes.push(`status from ${formatText(existing.status)} to ${formatText(data.status)}`)
    }

    if (existing.expense_date.getTime() !== data.expense_date.getTime()) {
      changes.push("expense date")
    }

    if (
      (existing.payee_name ?? null) !== data.payee_name ||
      (existing.payment_ref ?? null) !== data.payment_ref ||
      (existing.receipt_number ?? null) !== data.receipt_number ||
      (existing.receipt_url ?? null) !== data.receipt_url ||
      (existing.description ?? null) !== data.description ||
      (existing.remarks ?? null) !== data.remarks
    ) {
      changes.push("details")
    }

    if (changes.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No changes detected",
      })
    }

    // recorded_by stays the person who first recorded it
    await prisma.case_expense_tbl.update({
      where: { expense_id },
      data: {
        ...data,
        status: data.status as CaseExpenseStatus,
      },
    })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.UPDATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Updated expense "${data.expense_title}" on case ${auth.reference_number}: ${changes.join(", ")}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Expense updated",
    })
  } catch (error) {
    console.error("UPDATE EXPENSE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const { id, expenseId } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    if (auth.case_stage === "CLOSED" || auth.status === "CLOSED") {
      return closedResponse()
    }

    const expense_id = toBigInt(expenseId)

    if (!expense_id) {
      return NextResponse.json(
        { success: false, message: "Invalid expense" },
        { status: 400 }
      )
    }

    const existing = await prisma.case_expense_tbl.findFirst({
      where: { expense_id, case_id: auth.case_id },
      select: { expense_title: true, expense_type: true, amount: true },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Expense not found" },
        { status: 404 }
      )
    }

    await prisma.case_expense_tbl.delete({ where: { expense_id } })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.DELETE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Removed expense "${existing.expense_title}" (${formatText(existing.expense_type)}) of KES ${money(existing.amount.toNumber())} from case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Expense deleted",
    })
  } catch (error) {
    console.error("DELETE EXPENSE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}