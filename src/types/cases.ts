export type PartyAdvocate = {
  case_advocate_id: string
  // true = opposing advocate typed in by hand, false = picked from the KWS list
  is_external: boolean
  advocate_name: string | null
  law_firm: string | null
  email: string | null
  phone: string | null
  lsk_number: string | null
  // for KWS advocates: whether they are outside counsel (advocates_tbl.is_external)
  advocate_is_external: boolean | null
}

export type RepeatInfo = {
  other_cases: number
  same_type_cases: number
  references: string[]
}

export type Party = {
  party_id: string
  party_level: string | null
  party_type: string
  party_side: string
  name: string
  id_number: string | null
  phone: string | null
  is_kws: boolean
  is_initiator: boolean
  repeat_litigant: RepeatInfo | null
  advocates: PartyAdvocate[]
}

/** "1st Defendant" style label, used in selects and messages */
export const partyTitle = (
  party: Pick<Party, "party_level" | "party_type">,
  format: (text: string) => string
) => `${party.party_level ?? ""} ${format(party.party_type)}`.trim()