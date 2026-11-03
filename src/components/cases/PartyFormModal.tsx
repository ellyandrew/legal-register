"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Users, UserRound, IdCard, Phone, ShieldCheck } from "lucide-react"

import FormModal from "@/components/forms/FormModal"
import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"
import { useToast } from "@/components/ui/Toast"
import { formatText } from "@/lib/helper/formatText"
import {
  KWS_NAME,
  PARTY_LEVELS,
  PARTY_SIDES,
  PARTY_TYPES,
  defaultSideForType,
  nextFreeLevel,
} from "@/lib/constants/party"
import type { Party } from "@/types/cases"

type Props = {
  open: boolean
  onClose: () => void
  casePublicId: string
  parties: Party[]
  editing: Party | null
  onSaved: () => void
}

type Source = "KWS" | "EXTERNAL"

const EMPTY = {
  party_type: "",
  party_level: "",
  party_side: "",
  name: "",
  id_number: "",
  phone: "",
}

export default function PartyFormModal({
  open,
  onClose,
  casePublicId,
  parties,
  editing,
  onSaved,
}: Props) {

  const router = useRouter()
  const toast = useToast()

  const [source, setSource] = useState<Source>("EXTERNAL")
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const sideTouched = useRef(false)
  const kwsTaken = parties.some((p) => p.is_kws && p.party_id !== editing?.party_id)

  useEffect(() => {
    if (!open) return

    setErrors({})
    sideTouched.current = !!editing

    if (editing) {
      setSource(editing.is_kws ? "KWS" : "EXTERNAL")
      setForm({
        party_type: editing.party_type,
        party_level: editing.party_level ?? "",
        party_side: editing.party_side,
        name: editing.is_kws ? "" : editing.name,
        id_number: editing.id_number ?? "",
        phone: editing.phone ?? "",
      })
      return
    }

    // KWS is a party in almost every case, so offer it first
    setSource(kwsTaken ? "EXTERNAL" : "KWS")
    setForm(EMPTY)

  }, [open, editing])

  const change = (key: keyof typeof EMPTY, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: "" }))
  }

  const handleTypeChange = (type: string) => {

    const used = parties
      .filter(
        (p) => p.party_type === type && p.party_id !== editing?.party_id
      )
      .map((p) => p.party_level)

    setForm((prev) => ({
      ...prev,
      party_type: type,
      party_level: nextFreeLevel(used),
      party_side: sideTouched.current
        ? prev.party_side
        : defaultSideForType(type),
    }))

    setErrors((prev) => ({ ...prev, party_type: "", party_level: "" }))
  }

  const validate = () => {

    const next: Record<string, string> = {}

    if (!form.party_type) next.party_type = "Party type is required"
    if (!form.party_level) next.party_level = "Party level is required"
    if (!form.party_side) next.party_side = "Party side is required"

    if (source === "EXTERNAL") {
      if (!form.name.trim()) next.name = "Party name is required"
      if (!form.id_number.trim()) next.id_number = "ID number is required"
    }

    setErrors(next)

    return Object.keys(next).length === 0
  }

  const submit = async () => {

    if (!validate()) return

    try {

      setSaving(true)

      const res = await fetch(
        editing
          ? `/api/cases/file-case/party/${casePublicId}/parties/${editing.party_id}`
          : `/api/cases/file-case/party/${casePublicId}/parties`,
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            is_kws: source === "KWS",
            party_type: form.party_type,
            party_level: form.party_level,
            party_side: form.party_side,
            name: form.name.trim(),
            id_number: form.id_number.trim(),
            phone: form.phone.trim(),
          }),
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

        toast(data.message || "Failed to save party", "error")
        return
      }

      // repeat litigant: saved, but tell the user
      const repeat = data.data?.repeat_litigant

      toast(
        repeat
          ? `${data.message}. This person appears in ${repeat.other_cases} other case${repeat.other_cases === 1 ? "" : "s"}` +
              (repeat.same_type_cases
                ? `, ${repeat.same_type_cases} of the same case type`
                : "")
          : data.message,
        "success"
      )

      onClose()
      onSaved()

    } catch (error) {

      console.error(error)

      toast("Failed to save party", "error")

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
      title={editing ? "Edit Party" : "Add Party"}
      description="Parties named in the case, with their role and side."
      icon={Users}
      submitText={editing ? "Save Changes" : "Add Party"}
      size="lg"
    >

      {/* WHO IS THE PARTY */}
      <div>
        <p className="block text-sm font-medium text-gray-700 mb-2">
          Party
        </p>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "KWS", label: KWS_NAME, icon: ShieldCheck },
              { value: "EXTERNAL", label: "External party", icon: UserRound },
            ] as const
          ).map((option) => {

            const Icon = option.icon

            // KWS can only be added once, and an existing party keeps its kind
            const disabled =
              !!editing || (option.value === "KWS" && kwsTaken)

            return (
              <button
                key={option.value}
                type="button"
                disabled={disabled && source !== option.value}
                onClick={() => !editing && setSource(option.value)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition
                  ${source === option.value
                    ? "border-[#546512] bg-[#546512]/10 text-[#546512] font-medium"
                    : "border-gray-300 text-gray-600 hover:bg-gray-50"}
                  disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer`}
              >
                <Icon size={16} />
                {option.label}
              </button>
            )
          })}
        </div>

        {!editing && kwsTaken && (
          <p className="text-xs text-gray-400 mt-1.5">
            {KWS_NAME} is already a party in this case.
          </p>
        )}
      </div>

      {/* ROLE */}
      <div className="grid md:grid-cols-3 gap-5">

        <div>
          <Select
            label="Party Type"
            name="party_type"
            value={form.party_type}
            onChange={(e) => handleTypeChange(e.target.value)}
            options={PARTY_TYPES.map((type) => ({
              label: formatText(type),
              value: type,
            }))}
          />
          {errors.party_type && (
            <p className="text-xs text-red-600 mt-1.5">{errors.party_type}</p>
          )}
        </div>

        <div>
          <Select
            label="Party Level"
            name="party_level"
            value={form.party_level}
            onChange={(e) => change("party_level", e.target.value)}
            options={PARTY_LEVELS.map((level) => ({
              label: level,
              value: level,
            }))}
          />
          {errors.party_level && (
            <p className="text-xs text-red-600 mt-1.5">{errors.party_level}</p>
          )}
        </div>

        <div>
          <Select
            label="Party Side"
            name="party_side"
            value={form.party_side}
            onChange={(e) => {
              sideTouched.current = true
              change("party_side", e.target.value)
            }}
            options={PARTY_SIDES.map((side) => ({
              label: formatText(side),
              value: side,
            }))}
          />
          {errors.party_side && (
            <p className="text-xs text-red-600 mt-1.5">{errors.party_side}</p>
          )}
        </div>

      </div>

      {/* EXTERNAL PARTY DETAILS (KWS needs none) */}
      {source === "EXTERNAL" && (
        <div className="grid md:grid-cols-2 gap-5">

          <div className="md:col-span-2">
            <Input
              label="Party Name"
              type="text"
              name="name"
              value={form.name}
              onChange={(e) => change("name", e.target.value)}
              error={errors.name}
              placeholder="Full name or organisation"
              icon={UserRound}
            />
          </div>

          <Input
            label="ID Number"
            type="text"
            name="id_number"
            value={form.id_number}
            onChange={(e) => change("id_number", e.target.value)}
            error={errors.id_number}
            placeholder="ID, passport or registration number"
            icon={IdCard}
          />

          <Input
            label="Phone Number (optional)"
            type="tel"
            name="phone"
            value={form.phone}
            onChange={(e) => change("phone", e.target.value)}
            error={errors.phone}
            placeholder="+254 700 000 000"
            icon={Phone}
          />

        </div>
      )}

    </FormModal>
  )
}