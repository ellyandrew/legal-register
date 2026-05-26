"use client"

import { useState } from "react"
import Link from "next/link"
import {
    Scale, X, Save, FileText,
    Landmark, ReceiptText,
    User2, BadgeDollarSign, MapPin, ShieldCheck, ShieldAlert, PawPrint, FileWarning, BadgeAlert,
} from "lucide-react"

import FileUpload from "@/components/forms/FileUpload"
import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"

import ClusterSelect from "@/components/forms/ClusterSelect"

import { useToast } from "@/components/ui/Toast"

import PartiesAdvocatesForm from "@/components/forms/PartiesAdvocatesForm"

type CaseFormType = {
    // Core identifiers
    caseNumber: string
    referenceNumber: string

    // Case basics
    primaryParty: string
    caseType: "LITIGATION_CASE" | "WILDLIFE_DAMAGE_CLAIM" | ""

    // Wildlife claim fields
    incidentType:
    | "CROP_DESTRUCTION"
    | "LIVESTOCK_PREDATION"
    | "HUMAN_INJURY"
    | "HUMAN_FATALITY"
    | "PROPERTY_DAMAGE"
    | ""

    wildlifeSpecies: string
    natureOfClaim: string
    claimantId: string

    // Litigation fields
    causeOfAction: string

    // Status & workflow
    caseStage:
    | "FILED"
    | "MENTION"
    | "HEARING"
    | "JUDGMENT"
    | "CLOSED"
    | ""

    status:
    | "ACTIVE_PRE_TRIAL"
    | "ACTIVE_HEARING"
    | "ACTIVE_AWAITING_JUDGMENT"
    | "AWAITING_SETTLEMENT"
    | "SETTLED"
    | "JUDGMENT_WON"
    | "JUDGMENT_LOST"
    | "APPEAL_FILED"
    | "CLOSED"
    | ""

    clusterId: string

    // Court
    courtLevel:
    | "SMALL_CLAIMS_COURT"
    | "MAGISTRATES_COURT"
    | "HIGH_COURT"
    | "COURT_OF_APPEAL"
    | "SUPREME_COURT"
    | "NATIONAL_ENVIRONMENTAL_TRIBUNAL"
    | ""

    courtStation: string

    // Dates
    dateFiled: string

    // Financials
    amountClaimed: string
    amountAwarded: string
    costs: string

    // Arrays
    plaintiffs: string[]
    defendants: string[]
    plaintiffAdvocates: string[]
    defendantAdvocates: string[]

}

type UploadFile = {
    file: File
    title: string
    category: string
}

type FormErrors = Partial<Record<keyof CaseFormType | "files", string>>

export default function CreateCasePage() {

    const toast = useToast()
    const [submitting, setSubmitting] = useState(false)

    const [form, setForm] = useState<CaseFormType>({
        // Core identifiers
        caseNumber: "",
        referenceNumber: "",

        // Case basics
        primaryParty: "",
        caseType: "",

        // Wildlife claim fields
        incidentType: "",
        wildlifeSpecies: "",
        natureOfClaim: "",
        claimantId: "",

        // Litigation fields
        causeOfAction: "",

        // Status & workflow
        caseStage: "FILED",
        status: "ACTIVE_PRE_TRIAL",

        clusterId: "",

        // Court
        courtLevel: "",
        courtStation: "",

        // Dates
        dateFiled: "",

        // Financials
        amountClaimed: "",
        amountAwarded: "",
        costs: "",

        // Arrays
        plaintiffs: [""],
        defendants: [""],
        plaintiffAdvocates: [""],
        defendantAdvocates: [""],

    })

    const [files, setFiles] = useState<UploadFile[]>([])
    const [errors, setErrors] = useState<FormErrors>({});
    const [resetKey, setResetKey] = useState(0)

    const handleChange = <K extends keyof CaseFormType>(key: K, value: CaseFormType[K]) => {
        setForm(prev => ({ ...prev, [key]: value }))
        setErrors(prev => ({ ...prev, [key]: undefined }))
    }

    const validate = () => {

        const newErrors: FormErrors = {}
        const MAX_SIZE = 10 * 1024 * 1024 // 10MB

        // REQUIRED
        if (!form.caseNumber.trim()) {
            newErrors.caseNumber = "Case number is required"
        }

        if (!form.referenceNumber.trim()) {
            newErrors.referenceNumber = "Reference number is required"
        }

        if (!form.caseType) {
            newErrors.caseType = "Case type is required"
        }

        if (!form.clusterId) {
            newErrors.clusterId = "Cluster is required"
        }

        if (!form.primaryParty.trim()) {
            newErrors.primaryParty = "Claimant/Plaintiff name is required"
        }

        if (!form.dateFiled) {
            newErrors.dateFiled = "Date filed is required"
        }

        if (!form.courtLevel) {
            newErrors.courtLevel = "Court level is required"
        }

        if (!form.courtStation.trim()) {
            newErrors.courtStation = "Court station is required"
        }

        if (!form.clusterId) {
            newErrors.clusterId = "Cluster is required"
        }

        // WILDLIFE CLAIM
        if (form.caseType === "WILDLIFE_DAMAGE_CLAIM") {

            if (!form.incidentType) {
                newErrors.incidentType = "Incident type is required"
            }

            if (!form.wildlifeSpecies.trim()) {
                newErrors.wildlifeSpecies = "Wildlife species is required"
            }

            if (!form.natureOfClaim.trim()) {
                newErrors.natureOfClaim = "Nature of claim is required"
            }

            if (
                form.incidentType === "CROP_DESTRUCTION" &&
                !form.claimantId.trim()
            ) {
                newErrors.claimantId =
                    "Claimant ID is required for crop destruction claims"
            }
        }

        // LITIGATION
        if (form.caseType === "LITIGATION_CASE") {

            if (!form.causeOfAction.trim()) {
                newErrors.causeOfAction =
                    "Cause of action is required"
            }
        }

        // PARTIES
        if (!form.plaintiffs.some(p => p.trim())) {
            newErrors.plaintiffs =
                "At least one plaintiff is required"
        }

        if (!form.defendants.some(d => d.trim())) {
            newErrors.defendants =
                "At least one defendant is required"
        }

        // FILES
        files.forEach(({ file, title, category }) => {
            if (file.size > MAX_SIZE) {
                newErrors.files = "Each file must be less than 10MB"
            }

            if (!title.trim()) {
                newErrors.files = "Every file must have a title"
            }

            if (!category.trim()) {
                newErrors.files = "Every file must have a category"
            }
        })

        setErrors(newErrors)

        return Object.keys(newErrors).length === 0
    }

    const submit = async () => {

        if (!validate()) return

        try {

            setSubmitting(true)

            const formData = new FormData()

            formData.append(
                "data",
                JSON.stringify(form)
            )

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

            const res = await fetch("/api/cases/create",
                {
                    method: "POST",
                    body: formData,
                }
            )

            const data = await res.json()

            if (!res.ok) {
                throw new Error(
                    data.error || "Failed to create case"
                )
            }

            toast("Case registered successfully", "success")

            // RESET
            setForm({
                caseNumber: "",
                referenceNumber: "",

                primaryParty: "",
                caseType: "",

                incidentType: "",
                wildlifeSpecies: "",
                natureOfClaim: "",
                claimantId: "",

                causeOfAction: "",

                caseStage: "FILED",
                status: "ACTIVE_PRE_TRIAL",

                clusterId: "",

                courtLevel: "",
                courtStation: "",

                dateFiled: "",

                amountClaimed: "",
                amountAwarded: "",
                costs: "",

                plaintiffs: [""],
                defendants: [""],
                plaintiffAdvocates: [""],
                defendantAdvocates: [""],
            })

            setFiles([])
            setErrors({})
            setResetKey(prev => prev + 1)

        } catch (error: any) {
            toast(error.message || "Failed to register case", "error")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#546512]/10 flex items-center justify-center text-[#546512]">
                        <Scale size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Create Legal Case
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Register litigation matters and wildlife compensation claims
                        </p>
                    </div>
                </div>
                <Link
                    href="/register/cases/list"
                    className="inline-flex items-center gap-2 border border-[#546512] text-[#546512] px-4 py-2 rounded-xl hover:bg-[#546512] hover:text-white transition"
                >
                    <X size={18} />
                    Close
                </Link>
            </div>

            <div className="space-y-6">
                <div className="bg-white border rounded-2xl overflow-hidden">

                    <div className="border-b px-6 py-4 bg-[#f8f8f3]">
                        <div className="flex items-center gap-2">
                            <FileText size={18} className="text-[#546512]" />
                            <h2 className="font-semibold text-gray-800">
                                Case Information
                            </h2>
                        </div>
                    </div>

                    <div className="p-6 grid md:grid-cols-2 xl:grid-cols-3 gap-5">

                        {/* CASE NUMBER */}
                        <div className="space-y-2">
                            <Input
                                label="Case Number"
                                icon={FileText}
                                type="text"
                                name="caseNumber"
                                placeholder="Enter court case number"
                                value={form.caseNumber}
                                onChange={(e) => handleChange("caseNumber", e.target.value)}
                                error={errors.caseNumber}
                            />
                        </div>

                        {/* REFERENCE */}
                        <div className="space-y-2">
                            <Input
                                label="Reference Number"
                                icon={FileText}
                                type="text"
                                name="referenceNumber"
                                placeholder="Internal reference number"
                                value={form.referenceNumber}
                                onChange={(e) => handleChange("referenceNumber", e.target.value)}
                                error={errors.referenceNumber}
                            />
                        </div>

                        {/* PRIMARY PARTY */}
                        <div className="space-y-2">
                            <Input
                                label="Claimant/Plaintiff"
                                icon={User2}
                                type="text"
                                name="primaryParty"
                                placeholder="Enter Full Name"
                                value={form.primaryParty}
                                onChange={(e) => handleChange("primaryParty", e.target.value)}
                                error={errors.primaryParty}
                            />
                        </div>

                        {/* CASE TYPE */}
                        <div className="space-y-2">
                            <Select
                                label="Case Type"
                                icon={Scale}
                                name="caseType"
                                value={form.caseType}
                                onChange={(e) =>
                                    handleChange(
                                        "caseType",
                                        e.target.value as CaseFormType["caseType"]
                                    )
                                }
                                options={[
                                    { label: "Litigation Case", value: "LITIGATION_CASE" },
                                    { label: "Wildlife Damage Claim", value: "WILDLIFE_DAMAGE_CLAIM" },
                                ]}
                                error={errors.caseType}
                            />
                        </div>

                        {form.caseType === "WILDLIFE_DAMAGE_CLAIM" && (
                            <>
                                <div className="space-y-2">
                                    <Select
                                        label="Incident Type"
                                        name="incidentType"
                                        value={form.incidentType}
                                        icon={ShieldAlert}
                                        onChange={(e) =>
                                            handleChange(
                                                "incidentType",
                                                e.target.value as CaseFormType["incidentType"]
                                            )
                                        }
                                        options={[
                                            {
                                                label: "Crop Destruction",
                                                value: "CROP_DESTRUCTION",
                                            },
                                            {
                                                label: "Livestock Predation",
                                                value: "LIVESTOCK_PREDATION",
                                            },
                                            {
                                                label: "Human Injury",
                                                value: "HUMAN_INJURY",
                                            },
                                            {
                                                label: "Human Fatality",
                                                value: "HUMAN_FATALITY",
                                            },
                                            {
                                                label: "Property Damage",
                                                value: "PROPERTY_DAMAGE",
                                            },
                                        ]}
                                        error={errors.incidentType}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Input
                                        label="Wildlife Species"
                                        name="wildlifeSpecies"
                                        placeholder="e.g Elephant, Buffalo, Lion"
                                        value={form.wildlifeSpecies}
                                        onChange={(e) =>
                                            handleChange("wildlifeSpecies", e.target.value)
                                        }
                                        icon={PawPrint}
                                        error={errors.wildlifeSpecies}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Input
                                        label="Nature of Claim"
                                        name="natureOfClaim"
                                        placeholder="Describe the claim"
                                        value={form.natureOfClaim}
                                        onChange={(e) =>
                                            handleChange("natureOfClaim", e.target.value)
                                        }
                                        icon={FileWarning}

                                        error={errors.natureOfClaim}
                                    />
                                </div>

                                {form.incidentType === "CROP_DESTRUCTION" && (
                                    <div className="space-y-2">
                                        <Input
                                            label="Claimant ID Number"
                                            name="claimantId"
                                            placeholder="Enter Land Title Number"
                                            value={form.claimantId}
                                            onChange={(e) =>
                                                handleChange("claimantId", e.target.value)
                                            }
                                            icon={BadgeAlert}
                                            error={errors.claimantId}
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        {form.caseType === "LITIGATION_CASE" && (
                            <div className="space-y-2">
                                <Input
                                    label="Cause of Action"
                                    name="causeOfAction"
                                    placeholder="e.g Breach of Contract, Negligence"
                                    value={form.causeOfAction}
                                    onChange={(e) =>
                                        handleChange("causeOfAction", e.target.value)
                                    }
                                    icon={Scale}
                                    span
                                    error={errors.causeOfAction}
                                />
                            </div>
                        )}

                        {/* DATE FILED */}
                        <div className="space-y-2">
                            <Input
                                label="Date Filed"
                                name="dateFiled"
                                type="date"
                                placeholder="e.g Breach of Contract, Negligence"
                                value={form.dateFiled}
                                onChange={(e) =>
                                    handleChange("dateFiled", e.target.value)
                                }
                                icon={Scale}
                                span
                                error={errors.dateFiled}
                            />
                        </div>

                    </div>
                </div>

                {/* COURT DETAILS */}
                <div className="bg-white border rounded-2xl overflow-hidden">
                    <div className="border-b px-6 py-4 bg-[#f8f8f3]">
                        <div className="flex items-center gap-2">
                            <Landmark size={18} className="text-[#546512]" />
                            <h2 className="font-semibold text-gray-800">
                                Court Information
                            </h2>
                        </div>
                    </div>
                    <div className="p-6 grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {/* COURT LEVEL */}
                        <div className="space-y-2">
                            <Select
                                label="Court Level"
                                name="courtLevel"
                                value={form.courtLevel}
                                icon={Landmark}
                                onChange={(e) =>
                                    handleChange(
                                        "courtLevel",
                                        e.target.value as CaseFormType["courtLevel"]
                                    )
                                }
                                options={[
                                    {
                                        label: "Small Claims Court",
                                        value: "SMALL_CLAIMS_COURT",
                                    },
                                    {
                                        label: "Magistrates Court",
                                        value: "MAGISTRATES_COURT",
                                    },
                                    {
                                        label: "High Court",
                                        value: "HIGH_COURT",
                                    },
                                    {
                                        label: "Court of Appeal",
                                        value: "COURT_OF_APPEAL",
                                    },
                                    {
                                        label: "Supreme Court",
                                        value: "SUPREME_COURT",
                                    },
                                    {
                                        label: "National Environmental Tribunal",
                                        value: "NATIONAL_ENVIRONMENTAL_TRIBUNAL",
                                    },
                                ]}
                                error={errors.courtLevel}
                            />
                        </div>

                        {/* COURT STATION */}
                        <div className="space-y-2">
                            <Input
                                label="Court Station"
                                icon={MapPin}
                                type="text"
                                name="courtStation"
                                placeholder="e.g Nairobi Law Courts"
                                value={form.courtStation}
                                onChange={(e) => handleChange("courtStation", e.target.value)}
                                error={errors.courtStation}
                            />
                        </div>

                        {/* CLUSTER */}
                        <div className="space-y-2">
                            <ClusterSelect label="Cluster"
                                resetKey={resetKey}
                                onChange={(value) => {
                                    setForm(prev => ({
                                        ...prev,
                                        clusterId: value?.cluster_id?.toString() ?? ""
                                    }))
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* FINANCIALS */}
                <div className="bg-white border rounded-2xl overflow-hidden">
                    <div className="border-b px-6 py-4 bg-[#f8f8f3]">
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={18} className="text-[#546512]" />

                            <h2 className="font-semibold text-gray-800">
                                Financial Details
                            </h2>
                        </div>
                    </div>
                    <div className="p-6 grid md:grid-cols-3 gap-5">
                        <div className="space-y-2">
                            <Input
                                label="Amount Claimed"
                                icon={ReceiptText}
                                type="number"
                                name="amountClaimed"
                                placeholder="0.00"
                                value={form.amountClaimed}
                                onChange={(e) => handleChange("amountClaimed", e.target.value)}
                                error={errors.amountClaimed}
                            />
                        </div>
                        <div className="space-y-2">
                            <Input
                                label="Estimated Exposure / Awarded"
                                icon={Scale}
                                type="number"
                                name="amountAwarded"
                                placeholder="0.00"
                                value={form.amountAwarded}
                                onChange={(e) => handleChange("amountAwarded", e.target.value)}
                                error={errors.amountAwarded}
                            />
                        </div>

                        <div className="space-y-2">
                            <Input
                                label="Legal Cost"
                                icon={BadgeDollarSign}
                                type="number"
                                name="costs"
                                placeholder="0.00"
                                value={form.costs}
                                onChange={(e) => handleChange("costs", e.target.value)}
                                error={errors.costs}
                            />
                        </div>
                    </div>
                </div>

                {/* PARTIES & ADV */}
                <div className="bg-white border rounded-2xl overflow-hidden">
                    <div className="border-b px-6 py-4 bg-[#f8f8f3]">
                        <h2 className="font-semibold text-gray-800">
                            Parties & Advocates
                        </h2>
                    </div>
                    <div className="p-6">
                        <PartiesAdvocatesForm
                            plaintiffs={form.plaintiffs}
                            defendants={form.defendants}
                            plaintiffAdvocates={form.plaintiffAdvocates}
                            defendantAdvocates={form.defendantAdvocates}

                            errors={{
                                plaintiffs: errors.plaintiffs,
                                defendants: errors.defendants,
                                plaintiffAdvocates: errors.plaintiffAdvocates,
                                defendantAdvocates: errors.defendantAdvocates,
                            }}

                            onChange={(field, value) => {
                                setForm(prev => ({
                                    ...prev,
                                    [field]: value,
                                }))

                                setErrors(prev => ({
                                    ...prev,
                                    [field]: undefined,
                                }))
                            }}
                        />

                        {errors?.plaintiffs && (
                            <p className="text-xs text-red-500 mt-2">
                                {errors.plaintiffs}
                            </p>
                        )}

                        {errors?.defendants && (
                            <p className="text-xs text-red-500 mt-2">
                                {errors.defendants}
                            </p>
                        )}
                    </div>
                </div>

                {/* DOCUMENTS */}
                <div className="bg-white border rounded-2xl overflow-hidden">
                    <div className="border-b px-6 py-4 bg-[#f8f8f3]">
                        <h2 className="font-semibold text-gray-800">
                            Supporting Documents
                        </h2>
                    </div>
                    <div className="p-6">
                        <FileUpload
                            files={files}
                            setFiles={setFiles}
                            error={errors.files}
                        />
                    </div>
                </div>

                {/* ACTIONS */}
                <div className="flex items-center justify-end gap-3">

                    <Link
                        href="/register/cases/list"
                        className="px-5 py-3 border rounded-xl text-gray-700 hover:bg-gray-100 transition"
                    >
                        Cancel
                    </Link>

                    <button
                        type="button"
                        onClick={submit}
                        disabled={submitting}
                        className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl transition text-white
                        ${submitting
                                ? "bg-gray-400 cursor-not-allowed"
                                : "bg-[#546512] hover:bg-[#46530f] cursor-pointer"
                            }`}
                    >
                        <Save size={18} />

                        {submitting
                            ? "Submitting..."
                            : "Create Case"}
                    </button>

                </div>

            </div>

        </div>
    )
}