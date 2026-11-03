"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import {
    ArrowLeft,
    Save,
    Landmark,
    Gavel,
    MapPin,
    Building2,
    ChevronDown,
} from "lucide-react"

import Input from "@/components/forms/Input"
import Select from "@/components/forms/Select"

import { useToast } from "@/components/ui/Toast"

const COURT_TYPES = [
    "Supreme Court",
    "Court of Appeal",
    "High Court",
    "Employment and Labour Relations Court",
    "Environment and Land Court",
    "Magistrate Court",
    "Kadhi Court",
    "Tribunal",
    "Small Claims Court",
] as const

type CourtFormType = {
    court_name: string
    court_type: string
    location: string
}

type FormErrors = Partial<Record<keyof CourtFormType, string>>

const EMPTY_FORM: CourtFormType = {
    court_name: "",
    court_type: "",
    location: "",
}

export default function AddCourtPage() {

    const router = useRouter()
    const toast = useToast()
    const [creating, setCreating] = useState(false)
    const [errors, setErrors] = useState<FormErrors>({})
    const [form, setForm] = useState<CourtFormType>(EMPTY_FORM)

    const handleChange = (
        key: keyof CourtFormType,
        value: string
    ) => {

        setForm(prev => ({
            ...prev,
            [key]: value,
        }))

        setErrors(prev => ({
            ...prev,
            [key]: undefined,
        }))
    }

    const validate = () => {

        const newErrors: FormErrors = {}

        if (!form.court_name.trim()) {
            newErrors.court_name = "Court name is required"
        }

        if (!form.court_type) {
            newErrors.court_type = "Court type is required"
        }

        if (!form.location) {
            newErrors.location = "Court location is required"
        }

        setErrors(newErrors)

        return Object.keys(newErrors).length === 0
    }

    async function handleCreateCourt() {

        if (!validate()) return

        try {

            setCreating(true)

            const res = await fetch(
                "/api/settings/courts/add",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        court_name: form.court_name.trim(),
                        court_type: form.court_type,
                        location: form.location.trim() || null,
                    }),
                }
            )

            if (res.status === 401) {

                router.push("/login?session-expire=true")

                return
            }

            const data = await res.json()

            if (!res.ok || !data.success) {
                toast(data.message || "Failed to create court", "error")
                return
            }

            toast(data.message || "Court created successfully", "success")

            setForm(EMPTY_FORM)

        } catch (error) {

            console.error(error)

            toast(
                "Failed to create court",
                "error"
            )

        } finally {

            setCreating(false)
        }
    }

    return (

        <div className="min-h-screen bg-[#f5f7f9]">
            <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
                <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
                        <div>
                            <button
                                onClick={() => router.back()}
                                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#546512] transition mb-5 cursor-pointer"
                            >
                                <ArrowLeft size={16} />

                                Back to courts
                            </button>

                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-[#546512]/10 flex items-center justify-center">
                                    <Landmark
                                        size={30}
                                        className="text-[#546512]"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800">
                                        Add Court
                                    </h1>
                                    <p className="text-gray-500 mt-2">
                                        Register a court or tribunal so cases
                                        can be linked to it.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={handleCreateCourt}
                                disabled={creating}
                                className="h-11 px-5 rounded-xl bg-[#546512] text-white hover:bg-[#43500e] transition flex items-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                            >
                                <Save size={18} />
                                {creating
                                    ? "Saving..."
                                    : "Save Court"}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">

                    {/* COURT DETAILS */}
                    <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
                        <div className="px-8 py-5 border-b border-gray-200 bg-[#fafbf7]">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-[#546512]/10 flex items-center justify-center">
                                    <Building2
                                        size={20}
                                        className="text-[#546512]"
                                    />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-800">
                                        Court Details
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Name and level of the court.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-8">
                            <div className="grid md:grid-cols-2 gap-6">

                                <Input
                                    label="Court Name"
                                    type="text"
                                    name="court_name"
                                    value={form.court_name}
                                    onChange={(e) =>
                                        handleChange(
                                            "court_name",
                                            e.target.value
                                        )
                                    }
                                    error={errors.court_name}
                                    placeholder="e.g. Milimani Law Courts"
                                    icon={Landmark}
                                />

                                {/* COURT TYPE */}

                                <Select
                                    icon={Gavel}
                                    label="Court Type"
                                    name="court_type"
                                    value={form.court_type}
                                    onChange={(e) =>
                                        handleChange(
                                            "court_type",
                                            e.target.value
                                        )
                                    }
                                    options={COURT_TYPES.map((type) => ({
                                        label: type,
                                        value: type,
                                    }))}
                                    error={errors.court_type}
                                />

                            </div>
                        </div>
                    </div>

                    {/* LOCATION */}
                    <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
                        <div className="px-8 py-5 border-b border-gray-200 bg-[#fafbf7]">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                                    <MapPin
                                        size={20}
                                        className="text-blue-700"
                                    />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-800">
                                        Location
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Town or station where the court sits.
                                        Optional.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-8">
                            <div className="grid md:grid-cols-2 gap-6">

                                <Input
                                    label="Location"
                                    type="text"
                                    name="location"
                                    value={form.location}
                                    onChange={(e) =>
                                        handleChange(
                                            "location",
                                            e.target.value
                                        )
                                    }
                                    error={errors.location}
                                    placeholder="e.g. Nairobi"
                                    icon={MapPin}
                                />

                            </div>
                        </div>
                    </div>

                </div>

            </div>

        </div>
    )
}