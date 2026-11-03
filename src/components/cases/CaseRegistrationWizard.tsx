"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Scale,
  X,
  Check,
  FileText,
  Users,
  Paperclip,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2, FileUp
} from "lucide-react"

import CaseDetailsStep, { type CaseDetails } from "@/components/cases/CaseDetailsStep"
import CreateCaseParties from "@/components/cases/CreateCaseParties"
import CreateCaseDocuments from "@/components/cases/CreateCaseDocument"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useToast } from "@/components/ui/Toast"

type StepId = 1 | 2 | 3

const STEPS = [
  { id: 1 as StepId, label: "Case Details", description: "Court, case type and location", icon: FileText },
  { id: 2 as StepId, label: "Parties & Advocates", description: "Who is in the case and who represents them", icon: Users },
  { id: 3 as StepId, label: "Documents", description: "Pleadings, evidence and other files", icon: Paperclip },
]

type Props = {
  publicId?: string
}

export default function CaseRegistrationWizard({ publicId }: Props) {

  const router = useRouter()
  const toast = useToast()

  // finish registration (step 3)
  const [finishOpen, setFinishOpen] = useState(false)
  const [finishing, setFinishing] = useState(false)

  // files chosen in step 3 but not uploaded yet
  const [pendingFiles, setPendingFiles] = useState(0)

  const [caseData, setCaseData] = useState<CaseDetails | null>(null)
  const [loading, setLoading] = useState(!!publicId)
  const [loadError, setLoadError] = useState("")
  const [step, setStep] = useState<StepId>(1)

  const loadCase = useCallback(async () => {

    if (!publicId) return null

    try {

      const res = await fetch(`/api/cases/file-case/${publicId}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return null
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        setLoadError(data.message || "Failed to load case")
        return null
      }

      setCaseData(data.data)

      return data.data as CaseDetails

    } catch (error) {

      console.error(error)

      setLoadError("Failed to load case")

      return null
    }
  }, [publicId, router])

  const goToStep = (next: StepId) => {
    setStep(next)

    if (publicId) {
      window.history.replaceState(null, "", `?step=${next}`)
    }
  }

  // Load the draft, then open the step from the URL (?step=2),
  // or step 2 when none is given because step 1 is already done.
  useEffect(() => {

    if (!publicId) return

    setLoading(true)

    loadCase().then((loaded) => {

      if (loaded) {
        const fromUrl = Number(
          new URLSearchParams(window.location.search).get("step")
        )

        setStep(
          fromUrl === 1 || fromUrl === 2 || fromUrl === 3 ? fromUrl : 2
        )
      }

      setLoading(false)
    })
  }, [publicId, loadCase])

  const handleDetailsSaved = async (savedPublicId: string) => {

    // first save: the case now exists, move to its own URL
    if (!publicId) {
      router.replace(`/register/cases/${savedPublicId}/register?step=2`)
      return
    }

    // edited an existing draft: refresh the counts and continue
    await loadCase()
    goToStep(2)
  }

  // turns the draft into an active case
  const handleFinish = async () => {

    if (!publicId) return

    try {

      setFinishing(true)

      const res = await fetch(`/api/cases/file-case/${publicId}/submit`, {
        method: "POST",
      })

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to register case", "error")
        return
      }

      toast(
        `${data.message} (${data.data.reference_number})`,
        "success"
      )

      router.push("/register/cases/list")

    } catch (error) {

      console.error(error)
      toast("Failed to register case", "error")

    } finally {

      setFinishing(false)
      setFinishOpen(false)
    }
  }

  const done: Record<StepId, boolean> = {
    1: !!caseData,
    2: (caseData?._count.parties ?? 0) > 0,
    3: (caseData?._count.attachments ?? 0) > 0,
  }

  // steps 2 and 3 need the case to exist
  const canOpen = (id: StepId) => id === 1 || !!caseData

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center text-[#546512]">
            <Scale size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Register Legal Case
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Register litigation matters and wildlife compensation claims
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {caseData?.status === "DRAFT" && (
            <span className="text-xs font-medium text-amber-700 bg-amber-100 border border-amber-200 px-3 py-1 rounded-full">
              Draft - {caseData.reference_number}
            </span>
          )}

          <Link
            href="/register/cases/import"
            className="inline-flex items-center gap-2 border border-[#546512] text-[#546512] px-4 py-2 rounded-xl hover:bg-[#546512] hover:text-white transition"
          >
            <FileUp size={18} />
            Import
          </Link>

          <Link
            href="/register/cases/list"
            className="inline-flex items-center gap-2 border border-[#546512] text-[#546512] px-4 py-2 rounded-xl hover:bg-[#546512] hover:text-white transition"
          >
            <X size={18} />
            Close
          </Link>
        </div>
      </div>

      {/* STEPPER */}
      <div className="bg-white border rounded-2xl px-6 py-5">
        <ol className="flex items-center">
          {STEPS.map((s, i) => {

            const active = step === s.id
            const complete = done[s.id] && !active
            const Icon = s.icon

            return (
              <li
                key={s.id}
                className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}
              >
                <button
                  type="button"
                  disabled={!canOpen(s.id)}
                  onClick={() => goToStep(s.id)}
                  aria-current={active ? "step" : undefined}
                  className="flex items-center gap-3 text-left disabled:cursor-not-allowed cursor-pointer"
                >
                  <span
                    className={`w-10 h-10 shrink-0 rounded-full border flex items-center justify-center transition
                      ${active
                        ? "bg-[#546512] border-[#546512] text-white"
                        : complete
                          ? "bg-[#546512]/10 border-[#546512] text-[#546512]"
                          : "bg-white border-gray-300 text-gray-400"
                      }`}
                  >
                    {complete ? <Check size={18} /> : <Icon size={18} />}
                  </span>

                  <span className="hidden md:block">
                    <span
                      className={`block text-sm font-semibold ${active ? "text-gray-900" : "text-gray-600"}`}
                    >
                      {s.label}
                    </span>
                    <span className="block text-xs text-gray-400">
                      {s.description}
                    </span>
                  </span>
                </button>

                {i < STEPS.length - 1 && (
                  <span
                    className={`flex-1 h-px mx-4 ${done[s.id] ? "bg-[#546512]" : "bg-gray-200"}`}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </div>

      {/* CONTENT */}
      {loading ? (

        <div className="space-y-6" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border rounded-2xl h-40 animate-pulse"
            />
          ))}
        </div>

      ) : loadError ? (

        <div className="bg-white border border-red-200 rounded-2xl p-8 flex flex-col items-center gap-3 text-center">
          <AlertCircle size={36} className="text-red-500" />
          <p className="text-sm text-gray-700">{loadError}</p>
          <Link
            href="/register/cases/list"
            className="text-sm text-[#546512] hover:underline"
          >
            Back to cases
          </Link>
        </div>

      ) : (

        <>
          {/* STEP 1: key makes the form remount with fresh values after a reload */}
          {step === 1 && (
            <CaseDetailsStep
              key={caseData?.public_id ?? "new"}
              initial={caseData}
              onSaved={handleDetailsSaved}
            />
          )}

          {/* STEP 2: parties and their advocates */}
          {step === 2 && publicId && (
            <div className="space-y-6">
              <CreateCaseParties casePublicId={publicId} onChanged={loadCase} />

              <StepNav
                // onBack={() => goToStep(1)}
                onNext={() => goToStep(3)}
              />
            </div>
          )}

          {/* STEP 3: documents, then finish */}
          {step === 3 && publicId && (
            <div className="space-y-6">
              <CreateCaseDocuments
                casePublicId={publicId}
                onChanged={loadCase}
                onPendingChange={setPendingFiles}
              />

              {!done[2] && (
                <div className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>
                    Add at least one party in step 2 before finishing the
                    registration.
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border rounded-xl text-gray-700 bg-white hover:bg-gray-100 transition cursor-pointer"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>

                <button
                  type="button"
                  disabled={!done[2]}
                  onClick={() => setFinishOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white bg-[#546512] hover:bg-[#46530f] transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 size={18} />
                  Finish Registration
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* FINISH CONFIRMATION */}
      <ConfirmModal
        open={finishOpen}
        onClose={() => {
          if (!finishing) setFinishOpen(false)
        }}
        onConfirm={handleFinish}
        loading={finishing}
        variant="primary"
        title="Finish Registration"
        description={
          `Register case ${caseData?.reference_number ?? ""}? It will stop being a draft and appear in the cases list.` +
          (pendingFiles > 0
            ? ` You have ${pendingFiles} chosen file${pendingFiles === 1 ? "" : "s"} that ${pendingFiles === 1 ? "is" : "are"} not uploaded yet, and they will be lost.`
            : "")
        }
        confirmText="Register Case"
      />

    </div>
  )
}

function StepNav({
  onBack,
  onNext,
}: {
  onBack?: () => void
  onNext?: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-5 py-2.5 border rounded-xl text-gray-700 bg-white hover:bg-gray-100 transition cursor-pointer"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white bg-[#546512] hover:bg-[#46530f] transition cursor-pointer"
        >
          Next
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}