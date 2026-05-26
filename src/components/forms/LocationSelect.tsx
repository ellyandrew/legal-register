"use client"

import { useEffect, useState } from "react"
import Select from "@/components/forms/Select"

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
  onChange: (value: {
    region_id: number
    station_id: number
  } | null) => void

  initialRegionId?: number
  initialStationId?: number
}

export default function LocationSelector({ label, onChange, initialRegionId, initialStationId }: Props) {

  const [regions, setRegions] = useState<Region[]>([])
  const [stations, setStations] = useState<Station[]>([])

  const [region, setRegion] = useState("");
  const [station, setStation] = useState("");

  useEffect(() => {
    if (initialRegionId) {
      setRegion(String(initialRegionId))
    }
  }, [initialRegionId])

  useEffect(() => {
    if (initialStationId) {
      setStation(String(initialStationId))
    }
  }, [initialStationId])

  // Load regions
  useEffect(() => {
    fetch("/api/location/regions")
      .then(res => res.json())
      .then((data: Region[]) => {
        setRegions(data)

        if (data.length === 1) {
          setRegion(String(data[0].region_id))
        }
      })
  }, [])

  // Load stations when region changes
  useEffect(() => {
    if (!region) {
      setStations([])
      setStation("")
      return
    }

    fetch(`/api/location/stations?region=${region}`)
      .then(res => res.json())
      .then((data: Station[]) => {
        setStations(data)
        setStation("")

        if (data.length === 1) {
          setStation(String(data[0].station_id))
        }
      })
  }, [region])

  // Emit selected values
  useEffect(() => {
    if (!region || !station) {
      onChange(null)
      return
    }

    onChange({
      region_id: Number(region),
      station_id: Number(station)
    })
  }, [region, station])

  return (
    <div className="space-y-3">

      <label className="text-sm font-medium">{label}</label>

      <div className="grid md:grid-cols-2 gap-4">

        <Select
          label="Region"
          name="region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          options={regions.map(r => ({
            label: r.region_name,
            value: String(r.region_id)
          }))}
        />

        <Select
          label="Station"
          name="station"
          value={station}
          onChange={(e) => setStation(e.target.value)}
          options={stations.map(s => ({
            label: s.station_name,
            value: String(s.station_id)
          }))}
          disabled={!region}
        />

      </div>

    </div>
  )
}