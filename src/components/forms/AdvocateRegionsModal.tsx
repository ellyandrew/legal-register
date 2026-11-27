"use client"

import { useState } from "react"
import { MapPin } from "lucide-react"

import FormModal from "@/components/forms/FormModal"

export type AdvocateRegionOption = {
  region_id: number
  region_name: string
}

type Props = {
  open: boolean
  advocateName: string
  regions: AdvocateRegionOption[]
  assignedRegionIds: number[]
  saving: boolean
  onClose: () => void
  onSubmit: (regionIds: number[]) => void
}

export default function AdvocateRegionsModal({
  open,
  advocateName,
  regions,
  assignedRegionIds,
  saving,
  onClose,
  onSubmit,
}: Props) {
  const [selectedIds, setSelectedIds] = useState<number[]>(assignedRegionIds)

  const toggleRegion = (regionId: number) => {
    setSelectedIds((current) =>
      current.includes(regionId)
        ? current.filter((id) => id !== regionId)
        : [...current, regionId],
    )
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={() => onSubmit(selectedIds)}
      loading={saving}
      title="Manage Advocate Regions"
      description={`Choose the regions where ${advocateName} can be assigned.`}
      icon={MapPin}
      submitText="Save Regions"
      size="md"
    >
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {regions.map((region) => (
          <label
            key={region.region_id}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 hover:bg-gray-50"
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(region.region_id)}
              onChange={() => toggleRegion(region.region_id)}
              className="h-4 w-4 rounded border-gray-300 text-[#546512] focus:ring-[#546512]"
            />
            <span className="text-sm text-gray-700">{region.region_name}</span>
          </label>
        ))}
        {regions.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-500">
            No regions are available.
          </p>
        )}
      </div>
    </FormModal>
  )
}
