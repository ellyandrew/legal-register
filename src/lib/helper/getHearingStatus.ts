export type HearingStatus = "TODAY" | "UPCOMING" | "COMPLETED"

const toDateOnly = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate())

/**
 * CORE STATUS ENGINE (LEGAL SYSTEM SAFE)
 */
export function getHearingStatus(hearing: any): HearingStatus {
  const today = toDateOnly(new Date())

  const hearingDate = hearing.hearing_date
    ? toDateOnly(new Date(hearing.hearing_date))
    : null

  const nextDate = hearing.next_date
    ? toDateOnly(new Date(hearing.next_date))
    : null

  if (!hearingDate) return "COMPLETED"

  // TODAY
  if (hearingDate.getTime() === today.getTime()) {
    return "TODAY"
  }

  // UPCOMING (next_date takes priority if exists)
  const effectiveDate = nextDate || hearingDate

  if (effectiveDate.getTime() > today.getTime()) {
    return "UPCOMING"
  }

  return "COMPLETED"
}

/**
 * UI BADGE (TAILWIND CLASSES)
 */
export function getHearingStatusBadge(status: HearingStatus) {
  switch (status) {
    case "TODAY":
      return "bg-red-100 text-red-700 border-red-200"

    case "UPCOMING":
      return "bg-blue-100 text-blue-700 border-blue-200"

    case "COMPLETED":
      return "bg-green-100 text-green-700 border-green-200"

    default:
      return "bg-gray-100 text-gray-700 border-gray-200"
  }
}

/**
 * LABEL (OPTIONAL UI TEXT CLEANER)
 */
export function getHearingStatusLabel(status: HearingStatus) {
  switch (status) {
    case "TODAY":
      return "Today"

    case "UPCOMING":
      return "Upcoming"

    case "COMPLETED":
      return "Completed"

    default:
      return "Unknown"
  }
}