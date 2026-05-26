"use client"

import { useEffect, useState } from "react"

type Region = {
  region_id: number
  region_name: string
}

type Station = {
  station_id: number
  station_name: string
}

type Props = {
  label: string
  resetKey?: number
  onChange: (
    value: {
      region_id?: number
      station_id?: number
    } | null
  ) => void
}

export default function LocationFilter({
  label,
  onChange,
  resetKey,
}: Props) {

  const [regions, setRegions] = useState<Region[]>([])
  const [stations, setStations] = useState<Station[]>([])

  const [region, setRegion] = useState("")
  const [station, setStation] = useState("")

  const [loadingRegions, setLoadingRegions] = useState(false)
  const [loadingStations, setLoadingStations] = useState(false)

  // Load regions
  useEffect(() => {

    setLoadingRegions(true)

    fetch("/api/location/regions")
      .then(res => res.json())
      .then((data: Region[]) => {
        setRegions(data)
      })
      .finally(() => setLoadingRegions(false))

  }, [])

  // Load stations
  useEffect(() => {

    if (!region) {
      setStations([])
      setStation("")
      return
    }

    setLoadingStations(true)

    fetch(`/api/location/stations?region=${region}`)
      .then(res => res.json())
      .then((data: Station[]) => {
        setStations(data)
      })
      .finally(() => setLoadingStations(false))

  }, [region])

  // EMIT VALUES
  useEffect(() => {

    // ALL REGIONS
    if (!region) {
      onChange(null)
      return
    }

    // REGION ONLY
    if (region && !station) {
      onChange({
        region_id: Number(region),
      })

      return
    }

    // REGION + STATION
    onChange({
      region_id: Number(region),
      station_id: Number(station),
    })

  }, [region, station])

  // RESET
  useEffect(() => {
    setRegion("")
    setStation("")
    setStations([])
  }, [resetKey])

  return (
    <div className="space-y-3 w-full">

      <label className="text-sm font-medium text-gray-700">
        {label}
      </label>

      <div className="grid md:grid-cols-2 gap-4">

        {/* REGION */}
        <div className="space-y-2">

          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value)
              setStation("")
            }}
            disabled={loadingRegions}
            className="w-full h-12 rounded-xl border border-[#d1d5db] px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512] disabled:bg-gray-100"
          >

            <option value="">
              {loadingRegions
                ? "Loading regions..."
                : "All Regions"}
            </option>

            {regions.map((r) => (
              <option
                key={r.region_id}
                value={r.region_id}
              >
                {r.region_name}
              </option>
            ))}

          </select>

        </div>

        {/* STATION */}
        <div className="space-y-2">

          <select
            value={station}
            onChange={(e) => setStation(e.target.value)}
            disabled={!region || loadingStations}
            className="w-full h-12 rounded-xl border border-[#d1d5db] px-4 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512] disabled:bg-gray-100"
          >

            <option value="">
              {!region
                ? "All Stations"
                : loadingStations
                ? "Loading stations..."
                : "All Stations"}
            </option>

            {stations.map((s) => (
              <option
                key={s.station_id}
                value={s.station_id}
              >
                {s.station_name}
              </option>
            ))}

          </select>

        </div>

      </div>

    </div>
  )
}