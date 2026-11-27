export const KWS_NAME = "Kenya Wildlife Service"

// stored upper case, shown with formatText() ("INTERESTED_PARTY" -> "Interested Party")
export const PARTY_TYPES = [
  "PLAINTIFF",
  "CLAIMANT",
  "DEFENDANT",
  "APPLICANT",
  "RESPONDENT",
  "PETITIONER",
  "APPELLANT",
  "INTERESTED_PARTY",
  "GARNISHEE",
  "OTHER",
] as const

export const PARTY_SIDES = [
  "CLAIMANT_SIDE",
  "RESPONDENT_SIDE",
  "PROSECUTION",
  "DEFENCE",
  "OTHER",
] as const

const CLAIMANT_TYPES = ["PLAINTIFF", "CLAIMANT", "APPLICANT", "PETITIONER", "APPELLANT"]
const RESPONDENT_TYPES = ["DEFENDANT", "RESPONDENT"]

// 1 -> 1st, 2 -> 2nd, 11 -> 11th, 22 -> 22nd ...
export function ordinal(n: number) {
  const lastTwo = n % 100

  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`

  switch (n % 10) {
    case 1: return `${n}st`
    case 2: return `${n}nd`
    case 3: return `${n}rd`
    default: return `${n}th`
  }
}

// "1st" ... "99th"
export const PARTY_LEVELS = Array.from({ length: 99 }, (_, i) => ordinal(i + 1))

// "10th" -> 10 (as text "10th" sorts before "2nd")
export const levelNumber = (level: string | null | undefined) =>
  parseInt(level ?? "", 10) || 0

// The side a party type usually belongs to. The user can change it.
export function defaultSideForType(type: string) {
  if (CLAIMANT_TYPES.includes(type)) return "CLAIMANT_SIDE"
  if (RESPONDENT_TYPES.includes(type)) return "RESPONDENT_SIDE"
  return "OTHER"
}

// First level not yet used by this party type in the case
export function nextFreeLevel(usedLevels: (string | null)[]) {
  const used = new Set(usedLevels.map(levelNumber))

  for (let n = 1; n <= 99; n++) {
    if (!used.has(n)) return ordinal(n)
  }

  return ""
}