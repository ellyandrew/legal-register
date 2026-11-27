"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Users,
  Plus,
  UserPlus,
  Pencil,
  Trash2,
  ShieldCheck,
  Flag,
  AlertTriangle,
  X,
} from "lucide-react"

import PartyFormModal from "@/components/cases/PartyFormModal"
import AdvocateFormModal from "@/components/cases/AdvocateFormModal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { TableRowsSkeleton } from "@/components/ui/TableSkeleton"
import { useToast } from "@/components/ui/Toast"
import { formatText } from "@/lib/helper/formatText"
import { partyTitle, type Party, type PartyAdvocate } from "@/types/cases"

type Props = {
  casePublicId: string
  readOnly?: boolean
  // called after every change, so the wizard can refresh its step counts
  onChanged?: () => void
}

export default function CreateCaseParties({
  casePublicId,
  readOnly = false,
  onChanged,
}: Props) {

  const router = useRouter()
  const toast = useToast()

  const [parties, setParties] = useState<Party[]>([])
  const [loading, setLoading] = useState(true)

  const [partyModal, setPartyModal] = useState<{
    open: boolean
    editing: Party | null
  }>({ open: false, editing: null })

  const [advocateModal, setAdvocateModal] = useState<{
    open: boolean
    partyId?: string
  }>({ open: false })

  const [partyToDelete, setPartyToDelete] = useState<Party | null>(null)
  const [advocateToRemove, setAdvocateToRemove] = useState<{
    party: Party
    advocate: PartyAdvocate
  } | null>(null)
  const [busy, setBusy] = useState(false)

  const fetchParties = async (initial = false) => {
    try {
      if (initial) setLoading(true)

      const res = await fetch(`/api/cases/file-case/party/${casePublicId}/parties`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to load parties", "error")
        return
      }

      setParties(data.data)

    } catch (error) {
      console.error(error)
    } finally {
      if (initial) setLoading(false)
    }
  }

  useEffect(() => {
    fetchParties(true)
  }, [casePublicId])

  // after any change: reload the table and tell the parent
  const refresh = async () => {
    await fetchParties()
    onChanged?.()
  }

  const callDelete = async (url: string, failMessage: string) => {
    try {

      setBusy(true)

      const res = await fetch(url, { method: "DELETE" })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || failMessage, "error")
        return
      }

      toast(data.message, "success")

      await refresh()

    } catch (error) {

      console.error(error)
      toast(failMessage, "error")

    } finally {

      setBusy(false)
      setPartyToDelete(null)
      setAdvocateToRemove(null)
    }
  }

  const initials = (name: string) =>
    name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

      {/* HEADER */}
      <div className="border-b border-gray-200 px-6 py-4 bg-[#f8f8f3] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2">
          <Users size={18} className="text-[#546512]" />
          <div>
            <h2 className="font-semibold text-gray-800">
              Parties & Advocates
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Add everyone named in the case, then assign their advocates.
            </p>
          </div>
        </div>

        {!readOnly && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPartyModal({ open: true, editing: null })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white bg-[#546512] hover:bg-[#46530f] transition cursor-pointer"
            >
              <Plus size={16} />
              Add Party
            </button>

            <button
              type="button"
              disabled={parties.length === 0}
              onClick={() => setAdvocateModal({ open: true })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm border border-[#546512] text-[#546512] hover:bg-[#546512] hover:text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UserPlus size={16} />
              Assign Advocate
            </button>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#f8f8f3] border-b border-gray-200">
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="px-6 py-4 font-semibold">Party</th>
              <th className="px-6 py-4 font-semibold">Role</th>
              <th className="px-6 py-4 font-semibold">Side</th>
              <th className="px-6 py-4 font-semibold">Advocates</th>
              {!readOnly && (
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <TableRowsSkeleton
                rows={4}
                columns={[
                  { type: "avatar" },
                  { type: "text", width: "w-28" },
                  { type: "badge" },
                  { type: "text", width: "w-40" },
                  ...(readOnly ? [] : [{ type: "actions" as const }]),
                ]}
              />

            ) : parties.length === 0 ? (

              <tr>
                <td
                  colSpan={readOnly ? 4 : 5}
                  className="px-6 py-14 text-center"
                >
                  <div className="flex flex-col items-center gap-3 text-gray-400">
                    <Users size={40} />
                    <p className="text-sm">No parties added yet</p>
                  </div>
                </td>
              </tr>

            ) : (

              parties.map((party) => (

                <tr
                  key={party.party_id}
                  className="border-b border-gray-100 align-top hover:bg-[#fafaf7] transition"
                >

                  {/* PARTY */}
                  <td className="px-6 py-5">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center font-semibold
                          ${party.is_kws
                            ? "bg-green-100 text-green-700"
                            : "bg-[#546512]/10 text-[#546512]"}`}
                      >
                        {party.is_kws
                          ? <ShieldCheck size={20} />
                          : initials(party.name)}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800 text-sm">
                          {party.name}
                        </p>

                        {party.id_number && (
                          <p className="text-xs text-gray-500 mt-1">
                            ID {party.id_number}
                            {party.phone ? ` - ${party.phone}` : ""}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5 mt-2">

                          {party.is_initiator && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-100 text-blue-700">
                              <Flag size={11} />
                              Initiator
                            </span>
                          )}

                          {party.repeat_litigant && (
                            <span
                              title={`Appears on the claimant side in ${party.repeat_litigant.other_cases} other case${party.repeat_litigant.other_cases === 1 ? "" : "s"}` +
                                (party.repeat_litigant.same_type_cases
                                  ? `, ${party.repeat_litigant.same_type_cases} of the same case type`
                                  : "") +
                                `: ${party.repeat_litigant.references.join(", ")}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-700"
                            >
                              <AlertTriangle size={11} />
                              Repeat litigant ({party.repeat_litigant.other_cases})
                            </span>
                          )}

                        </div>
                      </div>
                    </div>
                  </td>

                  {/* ROLE */}
                  <td className="px-6 py-5 text-sm text-gray-700">
                    {partyTitle(party, formatText)}
                  </td>

                  {/* SIDE */}
                  <td className="px-6 py-5">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      {formatText(party.party_side)}
                    </span>
                  </td>

                  {/* ADVOCATES */}
                  <td className="px-6 py-5">
                    {party.advocates.length === 0 ? (
                      <span className="text-xs italic text-gray-400">
                        No advocate assigned
                      </span>
                    ) : (
                      <ul className="space-y-2">
                        {party.advocates.map((advocate) => (
                          <li
                            key={advocate.case_advocate_id}
                            className="flex items-start justify-between gap-3"
                          >
                            <div>
                              <p className="text-sm font-medium text-gray-800">
                                {advocate.advocate_name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {advocate.law_firm}
                              </p>
                              <span
                                className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium
                                  ${advocate.is_external
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-green-100 text-green-700"}`}
                              >
                                {advocate.is_external
                                  ? "Opposing"
                                  : advocate.advocate_is_external
                                    ? "KWS - external counsel"
                                    : "KWS"}
                              </span>
                            </div>

                            {!readOnly && (
                              <button
                                type="button"
                                title="Remove advocate"
                                onClick={() =>
                                  setAdvocateToRemove({ party, advocate })
                                }
                                className="text-gray-400 hover:text-red-600 cursor-pointer"
                              >
                                <X size={15} />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>

                  {/* ACTIONS */}
                  {!readOnly && (
                    <td className="px-6 py-5">
                      <div className="flex justify-end items-center gap-2">

                        <button
                          type="button"
                          title="Assign advocate"
                          onClick={() =>
                            setAdvocateModal({
                              open: true,
                              partyId: party.party_id,
                            })
                          }
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition cursor-pointer"
                        >
                          <UserPlus size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit party"
                          onClick={() =>
                            setPartyModal({ open: true, editing: party })
                          }
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition cursor-pointer"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete party"
                          onClick={() => setPartyToDelete(party)}
                          className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>
                  )}

                </tr>

              ))
            )}

          </tbody>
        </table>
      </div>

      {/* MODALS */}
      {!readOnly && (
        <>
          <PartyFormModal
            open={partyModal.open}
            onClose={() => setPartyModal({ open: false, editing: null })}
            casePublicId={casePublicId}
            parties={parties}
            editing={partyModal.editing}
            onSaved={refresh}
          />

          <AdvocateFormModal
            open={advocateModal.open}
            onClose={() => setAdvocateModal({ open: false })}
            casePublicId={casePublicId}
            parties={parties}
            initialPartyId={advocateModal.partyId}
            onSaved={refresh}
          />

          {/* DELETE PARTY */}
          <ConfirmModal
            open={!!partyToDelete}
            onClose={() => {
              if (!busy) setPartyToDelete(null)
            }}
            onConfirm={() =>
              partyToDelete &&
              callDelete(
                `/api/cases/file-case/party/${casePublicId}/parties/${partyToDelete.party_id}`,
                "Failed to delete party"
              )
            }
            loading={busy}
            variant="danger"
            title="Delete Party"
            description={
              `Are you sure you want to delete ${partyToDelete?.name ?? "this party"}?` +
              (partyToDelete?.advocates.length
                ? " Their advocates will be removed too."
                : "") +
              (partyToDelete?.is_initiator && parties.length > 1
                ? " The next party becomes the initiator."
                : "")
            }
            confirmText="Delete Party"
          />

          {/* REMOVE ADVOCATE */}
          <ConfirmModal
            open={!!advocateToRemove}
            onClose={() => {
              if (!busy) setAdvocateToRemove(null)
            }}
            onConfirm={() =>
              advocateToRemove &&
              callDelete(
                `/api/cases/file-case/party/${casePublicId}/parties/${advocateToRemove.party.party_id}/advocates/${advocateToRemove.advocate.case_advocate_id}`,
                "Failed to remove advocate"
              )
            }
            loading={busy}
            variant="danger"
            title="Remove Advocate"
            description={`Remove ${advocateToRemove?.advocate.advocate_name ?? "this advocate"} from ${advocateToRemove?.party.name ?? "this party"}?`}
            confirmText="Remove"
          />
        </>
      )}

    </div>
  )
}