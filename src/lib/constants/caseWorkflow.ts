export const ALLOWED_STAGES: Record<string, string[]> = {
  PENDING: ["PENDING", "FILED"],
  FILED: ["FILED", "MENTION"],
  MENTION: ["MENTION", "HEARING"],
  HEARING: ["HEARING", "JUDGMENT"],
  JUDGMENT: ["JUDGMENT", "CLOSED"],
  CLOSED: ["CLOSED", "HEARING"], // choosing HEARING reopens the case
}

// stage -> statuses allowed while the case is in that stage
export const ALLOWED_STATUSES: Record<string, string[]> = {
  PENDING: ["ACTIVE_PRE_TRIAL"],
  EDIT: ["ACTIVE_PRE_TRIAL"],
  FILED: ["ACTIVE_PRE_TRIAL", "SETTLED"],
  MENTION: ["ACTIVE_PRE_TRIAL", "SETTLED"],
  HEARING: ["ACTIVE_HEARING", "SETTLED", "APPEAL_FILED"],
  JUDGMENT: [
    "ACTIVE_AWAITING_JUDGMENT",
    "AWAITING_SETTLEMENT",
    "JUDGMENT_WON",
    "JUDGMENT_LOST",
    "APPEAL_FILED",
  ],
  CLOSED: ["CLOSED", "SETTLED", "JUDGMENT_WON", "JUDGMENT_LOST"],
}

export const allowedStagesFor = (stage: string) => ALLOWED_STAGES[stage] ?? []

export const allowedStatusesFor = (stage: string) =>
  ALLOWED_STATUSES[stage] ?? []