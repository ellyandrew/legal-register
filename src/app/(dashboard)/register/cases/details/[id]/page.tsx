"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { AlertCircle } from "lucide-react"

import CaseTabs, { CASE_TAB_KEYS } from "@/components/cases/CaseTabs"
import CaseDetailsSkeleton from "@/components/ui/CaseDetailsSkeleton"
import CaseHeader from "@/components/cases/CaseHeader"
import CaseOverview from "@/components/cases/CaseOverview"
import CreateCaseDocuments from "@/components/cases/CreateCaseDocument"
import CaseTimeline from "@/components/cases/CaseTimeline"
import CreateCaseParties from "@/components/cases/CreateCaseParties"
import CaseActivities from "@/components/cases/CaseActivities"
import CaseExpenses from "@/components/cases/CaseExpenses"
import CaseFinancials from "@/components/cases/CaseFinancials"
import CaseHearings from "@/components/cases/CaseHearings"
import { useToast } from "@/components/ui/Toast"

const LEGACY_TABS = ["hearings", "financials", "timeline"]

export default function CaseDetailsPage() {

    const params = useParams()
    const router = useRouter()
    const toast = useToast()

    // the page URL carries the case public_id
    const id = params.id as string

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [data, setData] = useState<any>(null)
    const [activeTab, setActiveTab] = useState("overview")

    // hearings, financial and logs from the old combined API
    const [legacy, setLegacy] = useState<any>(null)

    // ------------------------------------------------------------------------
    // Load the case (the core record only)
    const fetchCase = useCallback(async (showSkeleton = false) => {
        try {

            if (showSkeleton) setLoading(true)

            const res = await fetch(`/api/cases/file-case/${id}`)

            if (res.status === 401) {
                router.push("/login?session-expire=true")
                return
            }

            const json = await res.json()

            if (!res.ok || !json.success) {
                setError(json.message || "Failed to load case")
                return
            }

            // a draft is finished in the registration wizard
            if (json.data.status === "DRAFT") {
                router.replace(`/register/cases/${id}/register`)
                return
            }

            setError("")
            setData(json.data)

        } catch (err) {

            console.error(err)
            setError("Failed to load case")

        } finally {

            if (showSkeleton) setLoading(false)
        }
    }, [id, router])

    useEffect(() => {
        if (id) fetchCase(true)
    }, [id, fetchCase])

    // ------------------------------------------------------------------------
    // The open tab lives in the URL (#parties), so a refresh keeps it
    useEffect(() => {
        const fromUrl = window.location.hash.slice(1)

        if (CASE_TAB_KEYS.includes(fromUrl)) setActiveTab(fromUrl)
    }, [])

    const changeTab = (tab: string) => {
        setActiveTab(tab)
        window.history.replaceState(null, "", `#${tab}`)
    }

    // ------------------------------------------------------------------------
    // Old combined API: hearings, financial and logs, loaded when first needed
    const loadLegacy = useCallback(async () => {
        try {
            const res = await fetch(`/api/cases/details/${id}`)

            if (res.status === 401) {
                router.push("/login?session-expire=true")
                return
            }

            if (!res.ok) throw new Error("Failed")

            setLegacy(await res.json())

        } catch (err) {
            console.error(err)
            toast("Failed to load case data", "error")
        }
    }, [id, router])

    useEffect(() => {
        if (data && LEGACY_TABS.includes(activeTab) && !legacy) {
            loadLegacy()
        }
    }, [activeTab, data, legacy, loadLegacy])

    // ------------------------------------------------------------------------
    // One helper for every save: sends the request and shows the toast.
    // Returns true only when something was actually saved.
    async function call(
        url: string,
        method: "POST" | "PUT" | "DELETE",
        body: unknown,
        successMessage: string
    ) {
        try {

            const res = await fetch(url, {
                method,
                headers: body ? { "Content-Type": "application/json" } : undefined,
                body: body ? JSON.stringify(body) : undefined,
            })

            if (res.status === 401) {
                router.push("/login?session-expire=true")
                return false
            }

            const json = await res.json()

            if (!res.ok || json.success === false) {
                throw new Error(json.message || "Request failed")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return false
            }

            toast(successMessage, "success")

            return true

        } catch (err: any) {
            toast(err.message || "Request failed", "error")
            return false
        }
    }

    // Status and stage
    const updateStatus = async (status: string) => {
        const saved = await call(
            `/api/cases/status-stage/status/${id}`,
            "PUT",
            { status },
            "Case status updated successfully"
        )

        if (saved) {
            setLegacy(null) // the timeline has a new entry
            await fetchCase()
        }
    }

    const updateStage = async (stage: string) => {
        const saved = await call(
            `/api/cases/status-stage/stage/${id}`,
            "PUT",
            { stage },
            "Case stage updated successfully"
        )

        if (saved) {
            setLegacy(null)
            await fetchCase()
        }
    }

    // Hearings
    const addHearing = async (payload: any) => {
        if (await call(`/api/cases/hearings/add/${id}`, "POST", payload, "Hearing added successfully")) {
            await loadLegacy()
        }
    }

    const updateHearing = async (hearingId: number, payload: any) => {
        if (await call(`/api/cases/hearings/update/${id}/hearing/${hearingId}`, "PUT", payload, "Hearing updated successfully")) {
            await loadLegacy()
        }
    }

    const deleteHearing = async (hearingId: number) => {
        if (await call(`/api/cases/hearings/delete/${id}/hearing/${hearingId}`, "DELETE", null, "Hearing deleted successfully")) {
            await loadLegacy()
        }
    }

    // Financials: edit only
    const updateFinancials = async (financialId: number, payload: any) => {
        if (await call(`/api/cases/financials/update/${id}/financial/${financialId}`, "PUT", payload, "Financials updated successfully")) {
            await loadLegacy()
        }
    }

    // ------------------------------------------------------------------------
    if (loading) {
        return <CaseDetailsSkeleton />
    }

    if (error || !data) {
        return (
            <div className="bg-white border border-red-200 rounded-2xl p-10 flex flex-col items-center gap-3 text-center">
                <AlertCircle size={36} className="text-red-500" />

                <p className="text-sm text-gray-700">
                    {error || "Case not found"}
                </p>

                <Link
                    href="/register/cases/list"
                    className="text-sm text-[#546512] hover:underline"
                >
                    Back to cases
                </Link>
            </div>
        )
    }

    const canEditRecords = !!data.permissions?.canEditRecords
    const isClosed = data.case_stage === "CLOSED" || data.status === "CLOSED"

    return (
        <div className="space-y-6">

            <CaseHeader
                data={data}
                onUpdateStatus={updateStatus}
                onUpdateStage={updateStage}
            />

            <CaseTabs
                active={activeTab}
                onChange={changeTab}
                counts={{
                    parties: data._count?.parties ?? 0,
                    documents: data._count?.attachments ?? 0,
                    activities: data._count?.activities ?? 0,
                    financials: data._count?.expenses ?? 0,
                }}
            />

            {activeTab === "overview" && (
                <CaseOverview
                    data={data}
                    onRefresh={() => fetchCase()}
                />
            )}

            {activeTab === "parties" && (
                <CreateCaseParties
                    casePublicId={id}
                    readOnly={!canEditRecords}
                    onChanged={() => fetchCase()}
                />
            )}

            {activeTab === "documents" && (
                <CreateCaseDocuments
                    casePublicId={id}
                    readOnly={!canEditRecords}
                    onChanged={() => fetchCase()}
                />
            )}

            {activeTab === "activities" && (
                <CaseActivities
                    casePublicId={id}
                    readOnly={!canEditRecords}
                    onChanged={() => fetchCase()}
                />
            )}

            {/* Tabs still on the old combined API */}
            {["hearings", "timeline"].includes(activeTab) && !legacy && (
                <div className="bg-white border rounded-2xl h-48 animate-pulse" />
            )}

            {activeTab === "hearings" && legacy && (
                <CaseHearings
                    hearings={legacy.hearings || []}
                    onAddHearing={addHearing}
                    onUpdateHearing={updateHearing}
                    onDeleteHearing={deleteHearing}
                    onRefresh={loadLegacy}
                />
            )}

            {/* Financials: the amounts, then every expense until the case is closed */}
            {activeTab === "financials" && (
                <div className="space-y-6">
                    {/* {legacy ? (
                        <CaseFinancials
                            financial={legacy.financial || []}
                            onSave={updateFinancials}
                        />
                    ) : (
                        <div className="bg-white border rounded-2xl h-32 animate-pulse" />
                    )} */}

                    <CaseExpenses
                        casePublicId={id}
                        readOnly={!canEditRecords}
                        closed={isClosed}
                        onChanged={() => fetchCase()}
                    />
                </div>
            )}

            {activeTab === "timeline" && legacy && (
                <CaseTimeline logs={legacy.logs || []} />
            )}

        </div>
    )
}