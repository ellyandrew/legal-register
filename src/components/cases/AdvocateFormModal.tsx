"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  UserPlus,
  UserRound,
  Building2,
  Mail,
  Phone,
  BadgeCheck,
  ShieldCheck,
} from "lucide-react"

import FormModal from "@/components/forms/FormModal"
import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"
import AdvocateSelect, {
  type AdvocateOption,
} from "@/components/forms/AdvocateSelect"
import { useToast } from "@/components/ui/Toast"
import { formatText } from "@/lib/helper/formatText"
import { partyTitle, type Party } from "@/types/cases"

type Props = {
  open: boolean
  onClose: () => void
  casePublicId: string
  parties: Party[]
  // preselected when opened from a row's icon
  initialPartyId?: string
  onSaved: () => void
}

type Source = "KWS" | "OPPOSING"

const EMPTY_OPPOSING = {
  advocate_name: "",
  law_firm: "",
  email: "",
  phone: "",
  lsk_number: "",
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/

export default function AdvocateFormModal({
  open,
  onClose,
  casePublicId,
  parties,
  initialPartyId,
  onSaved,
}: Props) {

  const router = useRouter()
  const toast = useToast()

  const [partyId, setPartyId] = useState("")
  const [source, setSource] = useState<Source>("OPPOSING")
  const [kwsAdvocate, setKwsAdvocate] = useState<AdvocateOption | null>(null)
  const [opposing, setOpposing] = useState(EMPTY_OPPOSING)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  // KWS party -> KWS advocate, anyone else -> opposing advocate
  const defaultSource = (id: string): Source =>
    parties.find((p) => p.party_id === id)?.is_kws ? "KWS" : "OPPOSING"

  // reset each time the modal opens
  useEffect(() => {
    if (!open) return

    const id = initialPartyId ?? ""

    setPartyId(id)
    setSource(defaultSource(id))
    setKwsAdvocate(null)
    setOpposing(EMPTY_OPPOSING)
    setErrors({})
  }, [open, initialPartyId])

  const handlePartyChange = (id: string) => {
    setPartyId(id)
    // the list of KWS advocates depends on the party, so start again
    setKwsAdvocate(null)
    setSource(defaultSource(id))
    setErrors((prev) => ({ ...prev, party: "" }))
  }

  const changeOpposing = (key: keyof typeof EMPTY_OPPOSING, value: string) => {
    setOpposing((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: "" }))
  }

  const validate = () => {

    const next: Record<string, string> = {}

    if (!partyId) next.party = "Select the party being represented"

    if (source === "KWS") {
      if (!kwsAdvocate) next.advocate = "Select an advocate"
    } else {
      if (!opposing.advocate_name.trim()) {
        next.advocate_name = "Advocate name is required"
      }

      if (!opposing.law_firm.trim()) {
        next.law_firm = "Law firm is required"
      }

      if (opposing.email.trim() && !EMAIL_REGEX.test(opposing.email.trim())) {
        next.email = "Enter a valid email address"
      }

      if (opposing.phone.trim() && !PHONE_REGEX.test(opposing.phone.trim())) {
        next.phone = "Enter a valid phone number"
      }
    }

    setErrors(next)

    return Object.keys(next).length === 0
  }

  const submit = async () => {

    if (!validate()) return

    try {

      setSaving(true)

      const res = await fetch(
        `/api/cases/file-case/party/${casePublicId}/parties/${partyId}/advocates`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            source === "KWS"
              ? {
                  source,
                  advocate_public_id: kwsAdvocate?.public_id,
                }
              : {
                  source,
                  advocate_name: opposing.advocate_name.trim(),
                  law_firm: opposing.law_firm.trim(),
                  email: opposing.email.trim(),
                  phone: opposing.phone.trim(),
                  lsk_number: opposing.lsk_number.trim(),
                }
          ),
        }
      )

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      // keep the modal open on errors so the user can fix the form
      if (!res.ok || !data.success) {

        if (data.field) {
          setErrors((prev) => ({ ...prev, [data.field]: data.message }))
        }

        toast(data.message || "Failed to assign advocate", "error")
        return
      }

      toast(data.message || "Advocate assigned", "success")

      onClose()
      onSaved()

    } catch (error) {

      console.error(error)

      toast("Failed to assign advocate", "error")

    } finally {

      setSaving(false)
    }
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={submit}
      loading={saving}
      title="Assign Case Advocate"
      description="A party can have more than one advocate. Add them one at a time."
      icon={UserPlus}
      submitText="Assign Advocate"
      size="xl"
    >

      {/* PARTY BEING REPRESENTED */}
      <div>
        <Select
          label="Party Being Represented"
          name="party"
          value={partyId}
          onChange={(e) => handlePartyChange(e.target.value)}
          options={parties.map((party) => ({
            label: `${partyTitle(party, formatText)} - ${party.name}`,
            value: party.party_id,
          }))}
        />
        {errors.party && (
          <p className="text-xs text-red-600 mt-1.5">{errors.party}</p>
        )}
      </div>

      {/* WHERE THE ADVOCATE COMES FROM */}
      <div>
        <p className="block text-sm font-medium text-gray-700 mb-2">
          Advocate From
        </p>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "KWS", label: "Kenya Wildlife Service", icon: ShieldCheck },
              { value: "OPPOSING", label: "Opposing party", icon: UserRound },
            ] as const
          ).map((option) => {

            const Icon = option.icon

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setSource(option.value)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition cursor-pointer
                  ${source === option.value
                    ? "border-[#546512] bg-[#546512]/10 text-[#546512] font-medium"
                    : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}
              >
                <Icon size={16} />
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {source === "KWS" ? (
          <AdvocateSelect
            label="Select Existing KWS Advocate"
            value={kwsAdvocate}
            casePublicId={casePublicId}
            onChange={(value) => {
              setKwsAdvocate(value)
              setErrors((prev) => ({ ...prev, advocate: "" }))
            }}
            partyId={partyId || undefined}
            error={errors.advocate}
          />

      ) : (

        // Opposing party: type the details
        <div className="grid md:grid-cols-2 gap-5">

          <Input
            label="Advocate Name"
            type="text"
            name="advocate_name"
            value={opposing.advocate_name}
            onChange={(e) => changeOpposing("advocate_name", e.target.value)}
            error={errors.advocate_name}
            placeholder="Full name"
            icon={UserRound}
          />

          <Input
            label="Law Firm"
            type="text"
            name="law_firm"
            value={opposing.law_firm}
            onChange={(e) => changeOpposing("law_firm", e.target.value)}
            error={errors.law_firm}
            placeholder="Law firm"
            icon={Building2}
          />

          <Input
            label="Email (optional)"
            type="email"
            name="email"
            value={opposing.email}
            onChange={(e) => changeOpposing("email", e.target.value)}
            error={errors.email}
            placeholder="advocate@firm.co.ke"
            icon={Mail}
          />

          <Input
            label="Phone Number (optional)"
            type="tel"
            name="phone"
            value={opposing.phone}
            onChange={(e) => changeOpposing("phone", e.target.value)}
            error={errors.phone}
            placeholder="+254 700 000 000"
            icon={Phone}
          />

          <div className="md:col-span-2">
            <Input
              label="LSK Number (optional)"
              type="text"
              name="lsk_number"
              value={opposing.lsk_number}
              onChange={(e) => changeOpposing("lsk_number", e.target.value)}
              error={errors.lsk_number}
              placeholder="Law Society of Kenya number"
              icon={BadgeCheck}
            />
          </div>

        </div>

      )}

    </FormModal>
  )
}
