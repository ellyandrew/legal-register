import { NextResponse } from "next/server"
import { sendHearingReminders } from "@/jobs/hearing-reminders"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET
  const authorization = request.headers.get("authorization")

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const result = await sendHearingReminders()

    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error("HEARING REMINDER JOB FAILED", error)

    return NextResponse.json(
      { success: false, message: "Reminder job failed" },
      { status: 500 },
    )
  }
}
