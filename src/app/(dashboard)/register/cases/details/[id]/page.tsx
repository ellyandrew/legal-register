"use client"

import { useEffect, useState } from "react"

import { useParams, useRouter } from "next/navigation"

import {
    ArrowLeft,
    Pencil,
    Download,
    CalendarClock,
    Building2,
    Scale,
    User2,
    Landmark,
} from "lucide-react"

import Link from "next/link"

import CaseTabs from "@/components/cases/CaseTabs"

import CaseDetailsSkeleton from "@/components/ui/CaseDetailsSkeleton"
import CaseHeader from "@/components/cases/CaseHeader"
import CaseOverview from "@/components/cases/CaseOverview"
import CaseDocuments from "@/components/cases/CaseDocuments"
import CaseTimeline from "@/components/cases/CaseTimeline"
import CaseParties from "@/components/cases/CaseParties"
import CaseAdvocates from "@/components/cases/CaseAdvocates"
import CaseFinancials from "@/components/cases/CaseFinancials"
import CaseHearings from "@/components/cases/CaseHearings"
// import CaseAwards from "@/components/cases/CaseAwards"
import { useToast } from "@/components/ui/Toast"

type UploadFile = {
    file: File
    title: string
    category: string
}

export default function CaseDetailsPage() {

    const params = useParams()
    const router = useRouter()
    const toast = useToast()
    const id = params.id
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState("overview")
    const [data, setData] = useState<any>(null)

    // Fetch case
    async function fetchCase() {
        try {

            setLoading(true)

            const res = await fetch(`/api/cases/details/${id}`)

            if (res.status === 401) {

                router.push("/login?session-expire=true")

                return
            }

            if (!res.ok) {
                throw new Error("Failed")
            }

            const json = await res.json()

            setData(json)

        } catch (error) {

            console.error(error)

        } finally {

            setLoading(false)
        }
    }

    useEffect(() => {
        if (id) {
            fetchCase()
        }
    }, [id])

    // ------------------------------------------------------------------------
    // upload docs
    const uploadDocuments = async (files: UploadFile[]) => {

        try {
            const formData = new FormData()

            files.forEach(item => {
                formData.append("files", item.file)

                formData.append(
                    "meta",
                    JSON.stringify({
                        title: item.title,
                        category: item.category,
                        fileName: item.file.name,
                        fileType: item.file.type,
                        fileSize: item.file.size,
                    })
                )
            })

            const res = await fetch(
                `/api/cases/document-add/${id}`,
                {
                    method: "POST",
                    body: formData,
                }
            )

            const result = await res.json()

            if (!res.ok || !result.success) {
                throw new Error(result.message)
            }
            toast("Document added successfully", "success")
            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to add file", "error")
        }
    }

    // Delete doc
    async function deleteDocument(documentId: number) {
        try {
            const res = await fetch(
                `/api/cases/document-delete/${id}/documents/${documentId}`,
                { method: "DELETE", }
            )

            const json = await res.json()

            if (!res.ok) {
                throw new Error(json.message)
            }

            toast("Document deleted successfully", "success")
            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to delete document", "error")
        }
    }

    // edit doc meta
    async function updateDocument(
        documentId: number,
        payload: {
            title: string
            category: string
        }
    ) {
        try {
            const res = await fetch(
                `/api/cases/document-edit/${id}/document/${documentId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok) {
                throw new Error(json.message)
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Document updated", "success")
            await fetchCase()
        } catch (err: any) {
            toast(err.message, "error")
        }
    }

    // ------------------------------------------------------------------------
    // Parties
    async function addParty(payload: { name: string; type: "PLAINTIFF" | "DEFENDANT" }) {
        try {
            const res = await fetch(
                `/api/cases/add-parties/${id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to add party")
            }

            toast("Party added successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to add party", "error")
        }
    }

    async function updateParty(
        partyId: number,
        payload: {
            name: string
            type: "PLAINTIFF" | "DEFENDANT"
        }
    ) {
        try {
            const res = await fetch(
                `/api/cases/edit-parties/${id}/case/${partyId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to update party")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Party updated successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(
                error.message ||
                "Failed to update party",
                "error"
            )
        }
    }

    async function deleteParty(
        partyId: number
    ) {
        try {
            const res = await fetch(
                `/api/cases/delete-parties/${id}/case/${partyId}`,
                {
                    method: "DELETE",
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(
                    json.message ||
                    "Failed to delete party"
                )
            }

            toast(
                "Party deleted successfully",
                "success"
            )

            await fetchCase()
        } catch (error: any) {
            toast(
                error.message ||
                "Failed to delete party",
                "error"
            )
        }
    }

    // ------------------------------------------------------------------------
    // Advocates
    async function addAdvocate(payload: { name: string; side: "PLAINTIFF" | "DEFENDANT" }) {
        try {
            const res = await fetch(
                `/api/cases/add-advocate/${id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to add advocate")
            }

            toast("Advocate added successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to add advocate", "error")
        }
    }

    async function updateAdvocate(
        advocateId: number,
        payload: {
            name: string
            side: "PLAINTIFF" | "DEFENDANT"
        }
    ) {
        try {
            const res = await fetch(
                `/api/cases/edit-advocate/${id}/case/${advocateId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to update advocate")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Advocate updated successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(
                error.message ||
                "Failed to update advocate",
                "error"
            )
        }
    }

    async function deleteAdvocate(
        advocateId: number
    ) {
        try {
            const res = await fetch(
                `/api/cases/delete-advocate/${id}/case/${advocateId}`,
                {
                    method: "DELETE",
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(
                    json.message ||
                    "Failed to delete advocate"
                )
            }

            toast(
                "Advocate deleted successfully",
                "success"
            )

            await fetchCase()
        } catch (error: any) {
            toast(
                error.message ||
                "Failed to delete advocate",
                "error"
            )
        }
    }

    // ------------------------------------------------------------------------
    // Hearings
    async function AddHearing(payload: {
        hearing_date: string
        hearing_time?: string | null
        next_date?: string | null
        next_time?: string | null
        remarks?: string | null
    }) {
        try {
            const res = await fetch(
                `/api/cases/hearings/add/${id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to add hearing")
            }

            toast("Hearing added successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to add hearing", "error")
        }
    }

    async function updateHearing(
        hearingId: number,
        payload: {
            hearing_date: string
            hearing_time?: string | null
            next_date?: string | null
            next_time?: string | null
            remarks?: string | null
        }
    ) {
        try {
            const res = await fetch(
                `/api/cases/hearings/update/${id}/hearing/${hearingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to update hearing")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Hearing updated successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to update hearing", "error")
        }
    }

    async function deleteHearing(
        hearingId: number
    ) {
        try {
            const res = await fetch(
                `/api/cases/hearings/delete/${id}/hearing/${hearingId}`,
                {
                    method: "DELETE",
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to delete hearing")
            }

            toast("Hearing deleted successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to delete hearing", "error")
        }
    }

    // ------------------------------------------------------------------------
    // Financials - edit only, no add or delete
    async function updateFinancials(
        financialId: number,
        payload: {
            amount_claimed?: number
            amount_awarded?: number
            costs?: number
        }
    ) {
        try {
            const res = await fetch(
                `/api/cases/financials/update/${id}/financial/${financialId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to update financials")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Financials updated successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to update financials", "error")
        }
    }

    // ------------------------------------------------------------------------
     // Update status
     async function updateStatus(status: string ) {  
        try {
            const res = await fetch(
                `/api/cases/status-stage/status/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to update status")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Case status updated successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to update status", "error")
        }
    }

     // Update stage
     async function updateStage(stage: string) {
        try {
            const res = await fetch(
                `/api/cases/status-stage/stage/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ stage }),
                }
            )

            const json = await res.json()

            if (!res.ok || !json.success) {
                throw new Error(json.message || "Failed to update stage")
            }

            if (json.message === "No changes detected") {
                toast(json.message, "info")
                return
            }

            toast("Case stage updated successfully", "success")

            await fetchCase()
        } catch (error: any) {
            toast(error.message || "Failed to update case stage", "error")
        }
    }  


    if (loading) {
        return <CaseDetailsSkeleton />
    }

    if (!data) {
        return null
    }

    return (
        <div className="space-y-6">

            <CaseHeader
                data={data}
                onUpdateStatus={updateStatus}
                onUpdateStage={updateStage}
                onRefresh={fetchCase}
            />

            <CaseTabs
                active={activeTab}
                onChange={setActiveTab}
            />

            {activeTab === "overview" && (
                <CaseOverview
                    data={data}
                    onRefresh={fetchCase}
                />
            )}

            {activeTab === "documents" && (
                <CaseDocuments
                    documents={data?.attachments || []}
                    onUpload={uploadDocuments}
                    onDelete={deleteDocument}
                    onUpdate={updateDocument}
                />
            )}

            {activeTab === "timeline" && (
                <CaseTimeline
                    logs={data?.logs || []}
                />
            )}

            {activeTab === "parties" && (
                <CaseParties
                    parties={data?.parties || []}
                    onAdd={addParty}
                    onUpdate={updateParty}
                    onDelete={deleteParty}
                    onRefresh={fetchCase}
                />
            )}

            {activeTab === "advocates" && (
                <CaseAdvocates
                    advocates={data?.advocates || []}
                    onAdd={addAdvocate}
                    onUpdate={updateAdvocate}
                    onDelete={deleteAdvocate}
                    onRefresh={fetchCase}
                />
            )}

            {activeTab === "hearings" && (
                <CaseHearings
                    hearings={data?.hearings || []}
                    onAddHearing={AddHearing}
                    onUpdateHearing={updateHearing}
                    onDeleteHearing={deleteHearing}
                    onRefresh={fetchCase}
                />
            )}

            {activeTab === "financials" && (
                <CaseFinancials
                    financial={data?.financial || []}
                    onSave={updateFinancials}
                />
            )}

            {/* {activeTab === "awards" && (
    <CaseAwards
      caseId={data.case_id}
    />
  )} */}

        </div>
    )
}