"use client"

import { useEffect, useRef, useState } from "react"
import { Building2, MapPin } from "lucide-react"

import Select from "@/components/forms/Select"

type Station = {
    station_id: number
    station_name: string
}

type Region = {
    region_id: number
    region_name: string
    stations: Station[]
}

type Props = {
    label?: string

    regionValue?: number | null
    stationValue?: number | null

    resetKey?: number

    onRegionChange: (
        region: Region | null
    ) => void

    onStationChange: (
        station: Station | null
    ) => void
}

export default function RegionStationSelect({
    label = "Region",
    regionValue,
    stationValue,
    resetKey,
    onRegionChange,
    onStationChange,
}: Props) {
    const [regions, setRegions] = useState<Region[]>([])
    const [loading, setLoading] = useState(false)
    const previousResetKey = useRef(resetKey)

    useEffect(() => {
        async function loadLocations() {
            setLoading(true)

            try {
                const res = await fetch(
                    "/api/forms/region-station"
                )

                if (!res.ok) {
                    throw new Error(
                        "Failed to load region locations"
                    )
                }

                const data = await res.json()

                setRegions(data.data || [])
            } catch (error) {
                console.error("Failed to load region locations:", error)

                setRegions([])

            } finally {
                setLoading(false)
            }
        }

        loadLocations()
    }, [])

    useEffect(() => {
        if (resetKey === undefined) {
            return
        }

        if (previousResetKey.current === resetKey) {
            return
        }

        previousResetKey.current = resetKey

        onRegionChange(null)
        onStationChange(null)

    }, [resetKey, onRegionChange, onStationChange])

    const selectedRegion =
        regions.find(
            (region) =>
                region.region_id === regionValue
        ) ?? null

    const selectedStation =
        selectedRegion?.stations.find(
            (station) =>
                station.station_id === stationValue
        ) ?? null

    const handleRegionChange = (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => {
        const regionId = Number(e.target.value)

        const selected =
            regions.find(
                (region) =>
                    region.region_id === regionId
            ) ?? null

        onRegionChange(selected)

        // Region changed - clear station
        onStationChange(null)

    }

    const handleStationChange = (
        e: React.ChangeEvent<HTMLSelectElement>
    ) => {
        const stationId = Number(e.target.value)

        const selected =
            selectedRegion?.stations.find(
                (station) =>
                    station.station_id === stationId
            ) ?? null

        onStationChange(selected)

    }

    return (
        <div className="grid w-full gap-4 md:grid-cols-2">

            {/* Region */}

            <div className="w-full">
                <Select
                    label=""
                    name="region"
                    placeholder="- select region -"
                    icon={MapPin}
                    value={
                        regionValue != null
                            ? String(regionValue)
                            : ""
                    }
                    onChange={handleRegionChange}
                    disabled={loading}
                    options={
                        loading
                            ? [
                                {
                                    label:
                                        "Loading regions...",
                                    value: "",
                                },
                            ]
                            : regions.map(
                                (region) => ({
                                    label:
                                        region.region_name,
                                    value:
                                        String(
                                            region.region_id
                                        ),
                                })
                            )
                    }
                />
            </div>

            {/* Station */}

            <div className="w-full">
                <Select
                    label=""
                    name="station"
                    placeholder="- select station -"
                    icon={Building2}
                    value={
                        stationValue != null
                            ? String(stationValue)
                            : ""
                    }
                    onChange={handleStationChange}
                    disabled={
                        loading ||
                        !selectedRegion
                    }
                    options={
                        !selectedRegion
                            ? [
                                {
                                    label:
                                        "Select a region first",
                                    value: "",
                                },
                            ]
                            : selectedRegion.stations.map(
                                (station) => ({
                                    label:
                                        station.station_name,
                                    value:
                                        String(
                                            station.station_id
                                        ),
                                })
                            )
                    }
                />
            </div>

        </div>
    )
}
