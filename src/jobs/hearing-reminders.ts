import { prisma } from "@/lib/prisma"
import { transporter } from "@/lib/mailer"

const REMINDER_LEAD_MS = 24 * 60 * 60 * 1000
const JOB_INTERVAL_MS = 15 * 60 * 1000
const TIME_ZONE = "Africa/Nairobi"

type ReminderResult = {
  scanned: number
  sent: number
  failed: number
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;")
}

function formatNairobiDate(value: Date) {
  return new Intl.DateTimeFormat("en-KE", {
    timeZone: TIME_ZONE,
    dateStyle: "full",
    timeStyle: "short",
  }).format(value)
}

/**
 * Send one-day reminders for upcoming case activities.
 * Schedule the caller every 15 minutes. A persistent reminder record should
 * be added before enabling retries or overlapping job executions.
 */
export async function sendHearingReminders(now = new Date()): Promise<ReminderResult> {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("SMTP_USER and SMTP_PASS must be configured for activity reminders")
  }

  const windowEnd = new Date(now.getTime() + REMINDER_LEAD_MS)
  const windowStart = new Date(windowEnd.getTime() - JOB_INTERVAL_MS)

  const activities = await prisma.case_activity_tbl.findMany({
    where: {
      activity_status: "UPCOMING",
      scheduled_at: {
        gt: windowStart,
        lte: windowEnd,
      },
      case_register: {
        is: {
          assignedTo: {
            is: {
              isActive: true,
              email: { not: "" },
            },
          },
        },
      },
    },
    select: {
      activity_id: true,
      activity_title: true,
      activity_type: true,
      scheduled_at: true,
      location: true,
      case_register: {
        select: {
          public_id: true,
          case_number: true,
          reference_number: true,
          assignedTo: {
            select: {
              full_name: true,
              email: true,
            },
          },
        },
      },
    },
  })

  const result: ReminderResult = {
    scanned: activities.length,
    sent: 0,
    failed: 0,
  }

  for (const activity of activities) {
    const officer = activity.case_register.assignedTo
    const scheduledAt = activity.scheduled_at

    if (!officer?.email || !scheduledAt) {
      continue
    }

    const caseUrl = process.env.NEXTAUTH_URL
      ? `${process.env.NEXTAUTH_URL.replace(/\/$/, "")}/register/cases/details/${activity.case_register.public_id}`
      : undefined
    const greeting = escapeHtml(officer.full_name || "Legal Officer")
    const activityTitle = escapeHtml(activity.activity_title)
    const caseNumber = escapeHtml(activity.case_register.case_number)
    const reference = escapeHtml(activity.case_register.reference_number)
    const activityType = escapeHtml(activity.activity_type.replaceAll("_", " "))
    const location = activity.location ? escapeHtml(activity.location) : "Not specified"

    try {
      await transporter.sendMail({
        from: `"Legal Register" <${process.env.SMTP_USER}>`,
        to: officer.email,
        subject: `Reminder: ${activity.activity_title} in 24 hours`,
        text: [
          `Hello ${officer.full_name || "Legal Officer"},`,
          "",
          `This is a reminder that ${activity.activity_title} is scheduled for ${formatNairobiDate(scheduledAt)} (Africa/Nairobi).`,
          `Type: ${activity.activity_type.replaceAll("_", " ")}`,
          `Case: ${activity.case_register.case_number} (${activity.case_register.reference_number})`,
          `Location: ${activity.location || "Not specified"}`,
          ...(caseUrl ? [`Open case: ${caseUrl}`] : []),
        ].join("\n"),
        html: `
          <p>Hello ${greeting},</p>
          <p>This is a reminder that <strong>${activityTitle}</strong> is scheduled for
          <strong>${escapeHtml(formatNairobiDate(scheduledAt))}</strong>
          (Africa/Nairobi).</p>
          <p>Type: ${activityType}<br />
          Case: ${caseNumber} (${reference})<br />
          Location: ${location}</p>
          ${caseUrl ? `<p><a href="${escapeHtml(caseUrl)}">Open case</a></p>` : ""}
          <p>Legal Register</p>
        `,
      })
      result.sent += 1
    } catch (error) {
      result.failed += 1
      console.error(
        `ACTIVITY REMINDER SEND FAILED for activity ${activity.activity_id.toString()}`,
        error,
      )
    }
  }

  return result
}
