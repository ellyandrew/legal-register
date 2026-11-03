import { NextResponse } from "next/server"
import type { CaseExpenseStatus } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { formatText } from "@/lib/helper/formatText"
import { authorizeCase } from "@/lib/helper/caseParties"
import {
  parseExpenseBody,
  serializeExpense,
  userNameMap,
} from "@/lib/helper/caseTracking"
import {
  EXPENSE_STATUSES,
  EXPENSE_TYPES,
} from "@/lib/constants/caseTracking"

const money = (value: number) =>
  value.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const round2 = (value: number) => Math.round(value * 100) / 100

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id, "view")

    if (!auth.ok) return auth.response

    const { searchParams } = new URL(req.url)

    const status = searchParams.get("status") ?? ""
    const type = searchParams.get("expense_type") ?? ""

    const expenses = await prisma.case_expense_tbl.findMany({
      where: {
        case_id: auth.case_id,
        ...(EXPENSE_STATUSES.includes(status) && {
          status: status as CaseExpenseStatus,
        }),
        ...(EXPENSE_TYPES.includes(type) && { expense_type: type }),
      },
      orderBy: [{ expense_date: "desc" }, { expense_id: "desc" }],
      take: 1000,
    })

    // Totals ignore the filters: they always cover the whole case
    const grouped = await prisma.case_expense_tbl.groupBy({
      by: ["status"],
      where: { case_id: auth.case_id },
      _sum: { amount: true },
      _count: { _all: true },
    })

    const sum = (s: string) =>
      grouped.find((g) => g.status === s)?._sum.amount?.toNumber() ?? 0

    const pending = sum("PENDING")
    const approved = sum("APPROVED")
    const paid = sum("PAID")
    const rejected = sum("REJECTED")

    const names = await userNameMap(expenses.map((e) => e.recorded_by))

    return NextResponse.json({
      success: true,
      data: expenses.map((e) => serializeExpense(e, names)),
      totals: {
        // what the case has cost: rejected claims are not counted
        total: round2(pending + approved + paid),
        pending: round2(pending),
        approved: round2(approved),
        paid: round2(paid),
        rejected: round2(rejected),
        count: grouped.reduce((n, g) => n + g._count._all, 0),
      },
    })
  } catch (error) {
    console.error("FETCH EXPENSES ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Failed to fetch expenses" },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = await authorizeCase(id)

    if (!auth.ok) return auth.response

    // costs are recorded until the case is closed
    if (auth.case_stage === "CLOSED" || auth.status === "CLOSED") {
      return NextResponse.json(
        {
          success: false,
          message: "This case is closed. Reopen it to record more expenses",
        },
        { status: 409 }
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

    await prisma.case_expense_tbl.create({
      data: {
        ...data,
        status: data.status as CaseExpenseStatus,
        case_id: auth.case_id,
        recorded_by: auth.actorId,
      },
    })

    await logActivity({
      userId: auth.actorId,
      action: EventAction.CREATE,
      entity: EntityType.CASE,
      entityId: auth.case_id,
      description: `Recorded expense "${data.expense_title}" (${formatText(data.expense_type)}) of KES ${money(Number(data.amount))}, ${formatText(data.status)}, on case ${auth.reference_number}`,
      req,
    })

    return NextResponse.json({
      success: true,
      message: "Expense recorded",
    })
  } catch (error) {
    console.error("CREATE EXPENSE ERROR:", error)

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}