"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import {
  Scale,
  Search,
  RotateCcw,
  Plus,
  Download,
  X,
  Phone,
  Mail,
  MapPin,
  Building2,
  Briefcase,
  UserRound,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MapPinned,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { usePermissions } from "@/hooks/usePermissions"
import { useToast } from "@/components/ui/Toast"
import ConfirmModal from "@/components/ui/ConfirmModal"
import FormModal from "@/components/forms/FormModal"
import Input from "@/components/forms/Input"
import PageSkeleton from "@/components/ui/PageSkeleton"
import AdvocateRegionsModal, {
  type AdvocateRegionOption,
} from "@/components/forms/AdvocateRegionsModal"

type AdvocateFormType = {
  full_name: string
  law_firm: string
  email: string
  phone: string
  address: string
  is_external: boolean
  is_active: boolean
}

type FormErrors = Partial<Record<keyof AdvocateFormType, string>>
type AdvocateListItem = {
  public_id: string
  full_name: string
  law_firm: string
  email: string
  phone: string
  address: string | null
  is_external: boolean
  is_active: boolean
  has_access: boolean
  advocateRegions: {
    region: { region_id: number; region_name: string }
  }[]
}

const EMPTY_FORM: AdvocateFormType = {
  full_name: "",
  law_firm: "",
  email: "",
  phone: "",
  address: "",
  is_external: false,
  is_active: true,
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{7,15}$/

export default function AdvocatesPage() {
  const router = useRouter()
  const toast = useToast()
  const { can } = usePermissions()

  const [meta, setMeta] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [advocates, setAdvocates] = useState<AdvocateListItem[]>([])

  // typed value, applied to filters after a short pause
  const [searchInput, setSearchInput] = useState("")

  const [filters, setFilters] = useState({
    search: "",
    is_external: "",
    status: "",
    page: 1,
  })

  // DELETE
  const [advocateToDelete, setAdvocateToDelete] = useState<AdvocateListItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  // EDIT
  const [advocateToEdit, setAdvocateToEdit] = useState<AdvocateListItem | null>(null)
  const [editForm, setEditForm] = useState<AdvocateFormType>(EMPTY_FORM)
  const [editErrors, setEditErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)
  const [regionEditor, setRegionEditor] = useState<AdvocateListItem | null>(null)
  const [regionOptions, setRegionOptions] = useState<AdvocateRegionOption[]>([])
  const [savingRegions, setSavingRegions] = useState(false)

  const fetchAdvocates = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        search: filters.search || "",
        is_external: filters.is_external || "",
        status: filters.status || "",
        page: String(filters.page || 1),
        limit: "10",
      })

      const res = await fetch(`/api/settings/advocates/list?${params}`)

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      setAdvocates(data.data || [])

      setMeta(data.pagination)

    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdvocates()
  }, [
    filters.page,
    filters.search,
    filters.is_external,
    filters.status,
  ])

  // debounce the search box so we don't fetch on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev =>
        prev.search === searchInput.trim()
          ? prev
          : { ...prev, search: searchInput.trim(), page: 1 }
      )
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  const resetFilters = () => {
    setSearchInput("")
    setFilters({
      search: "",
      is_external: "",
      status: "",
      page: 1,
    })
  }

  // -----------------------------------
  // EDIT
  // -----------------------------------

  const openEdit = (advocate: AdvocateListItem) => {
    setEditForm({
      full_name: advocate.full_name ?? "",
      law_firm: advocate.law_firm ?? "",
      email: advocate.email ?? "",
      phone: advocate.phone ?? "",
      address: advocate.address ?? "",
      is_external: !!advocate.is_external,
      is_active: !!advocate.is_active,
    })
    setEditErrors({})
    setAdvocateToEdit(advocate)
  }

  const closeEdit = () => {
    if (!saving) setAdvocateToEdit(null)
  }

  const openRegionEditor = async (advocate: AdvocateListItem) => {
    try {
      const response = await fetch("/api/settings/advocates/regions")
      const data = await response.json()

      if (!response.ok || !data.success) {
        toast(data.message || "Failed to load regions", "error")
        return
      }

      setRegionOptions(data.data)
      setRegionEditor(advocate)
    } catch (error) {
      console.error(error)
      toast("Failed to load regions", "error")
    }
  }

  const saveAdvocateRegions = async (regionIds: number[]) => {
    if (!regionEditor) return

    try {
      setSavingRegions(true)
      const response = await fetch(
        `/api/settings/advocates/update/${regionEditor.public_id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ region_ids: regionIds }),
        },
      )
      const data = await response.json()

      if (!response.ok || !data.success) {
        toast(data.message || "Failed to update advocate regions", "error")
        return
      }

      toast(data.message || "Advocate regions updated", "success")
      setRegionEditor(null)
      await fetchAdvocates()
    } catch (error) {
      console.error(error)
      toast("Failed to update advocate regions", "error")
    } finally {
      setSavingRegions(false)
    }
  }

  const handleEditChange = (
    key: keyof AdvocateFormType,
    value: string | boolean
  ) => {
    setEditForm(prev => ({
      ...prev,
      [key]: value,
    }))

    setEditErrors(prev => ({
      ...prev,
      [key]: undefined,
    }))
  }

  const validateEdit = () => {

    const newErrors: FormErrors = {}

    if (!editForm.full_name.trim()) {
      newErrors.full_name = "Full name is required"
    }

    if (!editForm.law_firm.trim()) {
      newErrors.law_firm = "Law firm is required"
    }

    if (!editForm.email.trim()) {
      newErrors.email = "Email address is required"
    } else if (!EMAIL_REGEX.test(editForm.email.trim())) {
      newErrors.email = "Enter a valid email address"
    }

    if (!editForm.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else if (!PHONE_REGEX.test(editForm.phone.trim())) {
      newErrors.phone = "Enter a valid phone number"
    }

    setEditErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleUpdateAdvocate = async () => {

    if (!advocateToEdit || !validateEdit()) return

    try {

      setSaving(true)

      const res = await fetch(
        `/api/settings/advocates/update/${advocateToEdit.public_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: editForm.full_name.trim(),
            law_firm: editForm.law_firm.trim(),
            email: editForm.email.trim().toLowerCase(),
            phone: editForm.phone.trim(),
            address: editForm.address.trim() || null,
            is_external: editForm.is_external,
            is_active: editForm.is_active,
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
        toast(data.message || "Failed to update advocate", "error")
        return
      }

      toast(
        data.message || "Advocate updated successfully",
        "success"
      )

      setAdvocateToEdit(null)

      fetchAdvocates()

    } catch (error) {

      console.error(error)

      toast("Failed to update advocate", "error")

    } finally {

      setSaving(false)
    }
  }

  // -----------------------------------
  // DELETE
  // -----------------------------------

  const handleDeleteAdvocate = async () => {

    if (!advocateToDelete) return

    try {

      setDeleting(true)

      const res = await fetch(
        `/api/settings/advocates/delete/${advocateToDelete.public_id}`,
        { method: "DELETE" }
      )

      if (res.status === 401) {
        router.push("/login?session-expire=true")
        return
      }

      const data = await res.json()

      if (!res.ok || !data.success) {
        toast(data.message || "Failed to delete advocate", "error")
        return
      }

      toast(
        data.message || "Advocate deleted successfully",
        "success"
      )

      if (advocates.length === 1 && filters.page > 1) {
        setFilters(prev => ({
          ...prev,
          page: prev.page - 1,
        }))
      } else {
        fetchAdvocates()
      }

    } catch (error) {

      console.error(error)

      toast("Failed to delete advocate", "error")

    } finally {

      setDeleting(false)
      setAdvocateToDelete(null)
    }
  }

  const page = meta.page ?? 1
  const limit = meta.limit ?? 10
  const total = meta.total ?? 0
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = total === 0 ? 0 : Math.min(page * limit, total)

  if (loading && !advocates) {
    return (
        <PageSkeleton
            rows={8}
            columns={6}
            filterCount={3}
        />
    )
}

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-2xl bg-[#546512]/10 text-[#546512]">
            <Scale size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Advocate Management
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage advocates and law firms that can be assigned to cases
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="bg-white border border-[#546512] text-[#546512] px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[#546512] hover:text-white transition cursor-pointer"
          >
            <Download size={18} />
            Export
          </button>

          {can(PERMISSIONS.CREATE_ADVOCATE) && (
            <Link
              href="/register/settings/advocates/add"
              className="bg-[#546512] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:opacity-90 transition"
            >
              <Plus size={18} />
              Add Advocate
            </Link>
          )}

          <Link
            href="/dashboard"
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-100 transition"
          >
            <X size={18} />
            Close
          </Link>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2">

          {/* SEARCH BY NAME */}
          <div className="xl:col-span-2 flex items-center border border-gray-300 rounded-xl px-3 bg-white focus-within:ring-2 focus-within:ring-[#546512]">
            <Search size={18} className="text-gray-400" />
            <input
              placeholder="Search advocate name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full p-2.5 outline-none text-sm"
            />
          </div>

          {/* IS EXTERNAL */}
          <div className="relative">
            <select
              value={filters.is_external}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  is_external: e.target.value,
                  page: 1,
                }))
              }
              className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
            >
              <option value="">All Advocates</option>
              <option value="true">External</option>
              <option value="false">Internal</option>
            </select>
            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* STATUS */}
          <div className="relative">
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  status: e.target.value,
                  page: 1,
                }))
              }
              className="w-full appearance-none border border-gray-300 rounded-xl pl-3 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#546512] bg-white cursor-pointer"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>

          {/* ACTIONS */}
          <div className="flex gap-2">
            <button
              onClick={resetFilters}
              className="border border-gray-300 rounded-xl px-4 py-2.5 hover:bg-gray-100 transition cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="font-semibold text-gray-800">
              Advocates
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Internal and external advocates with their law firms
            </p>
          </div>
          <div className="text-sm text-gray-500">
            Total: <span className="font-semibold text-gray-700">{total.toLocaleString()}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#f8f8f3] border-b border-gray-200">
              <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4 font-semibold">
                  Advocate
                </th>
                <th className="px-6 py-4 font-semibold">
                  Law Firm
                </th>
                <th className="px-6 py-4 font-semibold">
                  Contact
                </th>
                <th className="px-6 py-4 font-semibold">
                  Type
                </th>
                <th className="px-6 py-4 font-semibold">
                  Status
                </th>
                <th className="px-6 py-4 font-semibold">
                  Regions / access
                </th>
                <th className="px-6 py-4 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>

              {loading ? (

                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 rounded bg-gray-200 animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))

              ) : advocates.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <Scale size={42} />
                      <p className="text-sm">
                        No advocates found
                      </p>
                    </div>
                  </td>
                </tr>

              ) : (

                advocates.map((advocate) => (

                  <tr
                    key={advocate.public_id}
                    className="border-b border-gray-100 hover:bg-[#fafaf7] transition"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-[#546512]/10 text-[#546512] flex items-center justify-center font-semibold">
                          {(advocate.full_name || "")
                            .split(" ")
                            .filter(Boolean)
                            .map((n: string) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase() || <UserRound size={18} />}
                        </div>

                        <div>
                          <p className="font-medium text-gray-800 text-sm">
                            {advocate.full_name}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                            <Mail size={12} />
                            {advocate.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Building2 size={16} className="text-gray-400" />
                        {advocate.law_firm}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <p className="text-sm text-gray-700 flex items-center gap-2">
                        <Phone size={14} className="text-gray-400" />
                        {advocate.phone}
                      </p>
                      {advocate.address && (
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                          <MapPin size={14} className="text-gray-400" />
                          {advocate.address}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border font-semibold text-xs ${
                          advocate.is_external
                            ? "bg-orange-100 text-orange-700 border-orange-200"
                            : "bg-blue-100 text-blue-700 border-blue-200"
                        }`}
                      >
                        <Briefcase size={14} />
                        {advocate.is_external ? "External" : "Internal"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`px-2.5 py-1 text-xs rounded-full font-medium inline-flex items-center gap-1
                        ${advocate.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"}
                      `}
                      >
                        {advocate.is_active ? (
                          <>
                            <CheckCircle2 size={16} /> Active
                          </>
                        ) : (
                          <>
                            <XCircle size={16} /> Inactive
                          </>
                        )}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-1">
                        {advocate.advocateRegions.map((assignment) => (
                          <span
                            key={assignment.region.region_id}
                            className="rounded-full bg-blue-50 px-2.5 py-1 text-xs text-blue-700"
                          >
                            {assignment.region.region_name}
                          </span>
                        ))}
                        {!advocate.is_external &&
                          advocate.advocateRegions?.length === 0 && (
                            <span className="text-xs text-amber-700">
                              No regions assigned
                            </span>
                          )}
                        {advocate.is_external && (
                          <span className="text-xs text-gray-500">External</span>
                        )}
                      </div>
                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          advocate.has_access
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {advocate.has_access ? "Has access" : "No access"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-5">
                      <div className="flex justify-end items-center gap-2">

                        {!advocate.is_external && can(PERMISSIONS.UPDATE_ADVOCATE) && (
                          <button
                            onClick={() => void openRegionEditor(advocate)}
                            title="Manage assigned regions"
                            className="flex h-9 items-center gap-1 rounded-lg border border-gray-300 px-2 text-xs hover:border-[#546512] hover:text-[#546512]"
                          >
                            <MapPinned size={15} />
                            Regions
                          </button>
                        )}

                        {can(PERMISSIONS.UPDATE_ADVOCATE) && (
                          <button
                            onClick={() => openEdit(advocate)}
                            title="Edit advocate"
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-[#546512] hover:text-white hover:border-[#546512] transition cursor-pointer"
                          >
                            <Pencil size={16} />
                          </button>
                        )}

                        {can(PERMISSIONS.DELETE_ADVOCATE) && (
                          <button
                            onClick={() => setAdvocateToDelete(advocate)}
                            title="Delete advocate"
                            className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>

                ))
              )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-6 py-4 border-t border-gray-200 bg-[#fafbf7]">

          <div className="text-sm text-gray-600">
            Showing{" "}
            <span className="font-semibold">
              {start}
            </span>
            {" "}to{" "}
            <span className="font-semibold">
              {end}
            </span>
            {" "}of{" "}
            <span className="font-semibold">
              {total}
            </span>
            {" "}advocates
          </div>

          <div className="flex items-center gap-2">

            <button
              disabled={meta.page === 1}
              onClick={() =>
                setFilters(prev => ({
                  ...prev,
                  page: prev.page - 1,
                }))
              }
              className="h-10 px-4 rounded-lg border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ChevronLeft size={16} />
              Prev
            </button>

            <div className="px-4 text-sm font-medium text-gray-700">
              Page {meta.page} of {meta.totalPages || 1}
            </div>

            <button
              disabled={meta.page >= meta.totalPages}
              onClick={() =>
                setFilters(prev => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="h-10 px-4 rounded-lg border border-gray-300 bg-white hover:border-[#546512] hover:text-[#546512] transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      </div>

      {regionEditor && (
        <AdvocateRegionsModal
          key={regionEditor.public_id}
          open
          advocateName={regionEditor.full_name}
          regions={regionOptions}
          assignedRegionIds={regionEditor.advocateRegions.map(
            (assignment) => assignment.region.region_id,
          )}
          saving={savingRegions}
          onClose={() => setRegionEditor(null)}
          onSubmit={saveAdvocateRegions}
        />
      )}

      {/* EDIT MODAL */}
      <FormModal
        open={!!advocateToEdit}
        onClose={closeEdit}
        onSubmit={handleUpdateAdvocate}
        loading={saving}
        title="Edit Advocate"
        description="Update the advocate's details."
        icon={Pencil}
        submitText="Save Changes"
        size="lg"
      >
        <div className="grid md:grid-cols-2 gap-5">

          <Input
            label="Full Name"
            type="text"
            name="full_name"
            value={editForm.full_name}
            onChange={(e) => handleEditChange("full_name", e.target.value)}
            error={editErrors.full_name}
            placeholder="Enter full name"
            icon={UserRound}
          />

          <Input
            label="Law Firm"
            type="text"
            name="law_firm"
            value={editForm.law_firm}
            onChange={(e) => handleEditChange("law_firm", e.target.value)}
            error={editErrors.law_firm}
            placeholder="Law firm"
            icon={Building2}
          />

          <Input
            label="Email"
            type="email"
            name="email"
            value={editForm.email}
            onChange={(e) => handleEditChange("email", e.target.value)}
            error={editErrors.email}
            placeholder="advocate@firm.co.ke"
            icon={Mail}
          />

          <Input
            label="Phone Number"
            type="tel"
            name="phone"
            value={editForm.phone}
            onChange={(e) => handleEditChange("phone", e.target.value)}
            error={editErrors.phone}
            placeholder="+254 700 000 000"
            icon={Phone}
          />

          <div className="md:col-span-2">
            <Input
              label="Address"
              type="text"
              name="address"
              value={editForm.address}
              onChange={(e) => handleEditChange("address", e.target.value)}
              error={editErrors.address}
              placeholder="Optional"
              icon={MapPin}
            />
          </div>

        </div>

        <div className="flex flex-wrap gap-8 pt-1">

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={editForm.is_external}
              onChange={(e) => handleEditChange("is_external", e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
            />
            <span className="text-sm text-gray-700">
              External Advocate
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={editForm.is_active}
              onChange={(e) => handleEditChange("is_active", e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
            />
            <span className="text-sm text-gray-700">
              Active Advocate
            </span>
          </label>

        </div>
      </FormModal>

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        open={!!advocateToDelete}
        onClose={() => {
          if (!deleting) setAdvocateToDelete(null)
        }}
        onConfirm={handleDeleteAdvocate}
        loading={deleting}
        variant="danger"
        title="Delete Advocate"
        description={`Are you sure you want to delete ${advocateToDelete?.full_name ?? "this advocate"}${
          advocateToDelete?.law_firm ? ` of ${advocateToDelete.law_firm}` : ""
        }? This action cannot be undone.`}
        confirmText="Delete Advocate"
      />

    </div>
  )
}
