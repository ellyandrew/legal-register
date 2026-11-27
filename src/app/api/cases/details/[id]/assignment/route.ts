import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { logActivity } from "@/lib/logger"
import { EntityType, EventAction } from "@/lib/constants/activity"
import { transporter } from "@/lib/mailer"

type Context = { params: Promise<{ id: string }> }

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }

    return entities[character]
  })
}

function assignmentEmailHtml({
  recipientName,
  caseNumber,
  referenceNumber,
  message,
}: {
  recipientName: string
  caseNumber: string
  referenceNumber: string
  message: string
}) {
  return `
    <div style="font-family:Arial,sans-serif;background:#f7f5e9;padding:24px">
      <div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:28px">
        <h1 style="margin:0;color:#546512;font-size:22px">Kenya Wildlife Service</h1>
        <p style="margin:6px 0 22px;color:#6b7280">Legal Data Register</p>
        <hr style="border:0;border-top:1px solid #e5e7eb" />
        <p style="color:#374151">Dear ${escapeHtml(recipientName)},</p>
        <p style="color:#374151">${escapeHtml(message)}</p>
        <div style="margin:20px 0;padding:16px;background:#f8fafc;border-radius:8px">
          <p style="margin:0 0 8px;color:#6b7280;font-size:12px">CASE</p>
          <p style="margin:0;color:#111827;font-weight:bold">${escapeHtml(caseNumber)}</p>
          <p style="margin:6px 0 0;color:#6b7280">Reference: ${escapeHtml(referenceNumber)}</p>
        </div>
        <p style="color:#6b7280;font-size:13px">Please sign in to the Legal Data Register to view the case details.</p>
      </div>
    </div>
  `
}

async function sendAssignmentEmail(
  to: string,
  subject: string,
  html: string,
) {
  await transporter.sendMail({
    from: process.env.SMTP_USER
      ? `"Legal Data Register" <${process.env.SMTP_USER}>`
      : undefined,
    to,
    subject,
    html,
  })
}

async function authorize() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  if (!hasPermission(session.user.permissions ?? [], PERMISSIONS.ASSIGN_CASE)) {
    return { response: NextResponse.json({ error: "Action declined" }, { status: 403 }) }
  }
  return { session }
}

export async function GET(_request: NextRequest, context: Context) {
  const auth = await authorize()
  if ("response" in auth) return auth.response
  const { id } = await context.params
  const caseRecord = await prisma.cases_tbl.findUnique({ where: { public_id: id }, select: { case_id: true, region_id: true } })
  if (!caseRecord) return NextResponse.json({ error: "Case not found" }, { status: 404 })

  const officers = await prisma.user_tbl.findMany({
    where: {
      isActive: true,
      profile: {
        advocateRegions: { some: { region_id: caseRecord.region_id }, },
      },
      user_roles: { some: { role: { name: "LEGAL_OFFICER" } } },
    },
    select: { user_id: true, full_name: true, email: true, station: { select: { station_name: true } } },
    orderBy: { full_name: "asc" },
  })

  return NextResponse.json(safeJson({ officers }))
}

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await authorize()
  if ("response" in auth) return auth.response
  const { id } = await context.params

  try {
    const body = await request.json()
    const assignedToId = String(body?.assignedToId ?? "")
    if (!/^\d+$/.test(assignedToId)) return NextResponse.json({ error: "Select a legal officer." }, { status: 400 })

    const caseRecord = await prisma.cases_tbl.findUnique({
      where: { public_id: id },
      select: { case_id: true, public_id: true, reference_number: true, case_number: true, region_id: true, assigned_to_id: true },
    })
    if (!caseRecord) return NextResponse.json({ error: "Case not found" }, { status: 404 })

    const officer = await prisma.user_tbl.findFirst({
      where: {
        user_id: BigInt(assignedToId), isActive: true, 
        profile: {
        advocateRegions: { some: { region_id: caseRecord.region_id }, },
      },
        user_roles: { some: { role: { name: "LEGAL_OFFICER" } } },
      },
      select: { user_id: true, full_name: true, email: true },
    })
    if (!officer) return NextResponse.json({ error: "Choose an active Legal Officer assigned to the case region." }, { status: 422 })

    if (caseRecord.assigned_to_id === officer.user_id) {
      return NextResponse.json(safeJson({
        success: true,
        assignedTo: officer,
        emailNotifications: { sent: 0, failed: 0 },
      }))
    }

    const previousOfficer = caseRecord.assigned_to_id
      ? await prisma.user_tbl.findUnique({
          where: { user_id: caseRecord.assigned_to_id },
          select: { full_name: true, email: true },
        })
      : null
    const isReassignment = Boolean(caseRecord.assigned_to_id)

    const updated = await prisma.cases_tbl.update({
      where: { case_id: caseRecord.case_id },
      data: { assigned_to_id: officer.user_id },
      select: { assignedTo: { select: { user_id: true, full_name: true, email: true } } },
    })

    await logActivity({
      userId: BigInt(auth.session.user.id), action: EventAction.ASSIGN_CASE, entity: EntityType.CASE,
      entityId: caseRecord.case_id,
      description: `${caseRecord.assigned_to_id ? "Reassigned" : "Assigned"} case ${caseRecord.reference_number} to ${officer.full_name}`,
      meta: { changes: [{ field: "assigned_to_id", label: "Assigned Legal Officer", from: caseRecord.assigned_to_id?.toString() ?? null, to: officer.user_id.toString() }] },
      req: request,
    })

    const emailTasks = [
      sendAssignmentEmail(
        officer.email,
        `${isReassignment ? "Case reassigned to you" : "Case assigned to you"}: ${caseRecord.case_number}`,
        assignmentEmailHtml({
          recipientName: officer.full_name,
          caseNumber: caseRecord.case_number,
          referenceNumber: caseRecord.reference_number,
          message: isReassignment
            ? "This case has been reassigned to you."
            : "This case has been assigned to you.",
        }),
      ),
    ]

    if (isReassignment && previousOfficer?.email) {
      emailTasks.push(
        sendAssignmentEmail(
          previousOfficer.email,
          `Case reassigned: ${caseRecord.case_number}`,
          assignmentEmailHtml({
            recipientName: previousOfficer.full_name,
            caseNumber: caseRecord.case_number,
            referenceNumber: caseRecord.reference_number,
            message: `This case has been reassigned to ${officer.full_name}.`,
          }),
        ),
      )
    }

    const emailResults = await Promise.allSettled(emailTasks)
    const sentEmails = emailResults.filter((result) => result.status === "fulfilled").length
    const failedEmails = emailResults.length - sentEmails

    if (failedEmails > 0) {
      console.error("CASE ASSIGNMENT EMAIL DELIVERY FAILED", {
        caseId: caseRecord.case_id.toString(),
        failedEmails,
      })
    }

    return NextResponse.json(safeJson({
      success: true,
      assignedTo: updated.assignedTo,
      emailNotifications: { sent: sentEmails, failed: failedEmails },
    }))
  } catch (error) {
    console.error("CASE ASSIGNMENT ERROR", error)
    return NextResponse.json({ error: "Failed to assign case" }, { status: 500 })
  }
}
