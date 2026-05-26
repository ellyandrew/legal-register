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

type User = {
  user_id: bigint
  full_name: string
  email: string
}

type Props = {
  label: string
  resetKey?: number
  onChange: (value: {
    region_id: number
    station_id: number
    user_id: bigint
  } | null) => void
}

export default function LocationUserFilter({
  label,
  onChange,
  resetKey
}: Props) {

  const [regions, setRegions] = useState<Region[]>([])
  const [stations, setStations] = useState<Station[]>([])

  const [region, setRegion] = useState("")
  const [station, setStation] = useState("")

  const [users, setUsers] = useState<User[]>([])
  const [userSearch, setUserSearch] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const [loadingRegions, setLoadingRegions] = useState(false)
  const [loadingStations, setLoadingStations] = useState(false)
  const [loadingUsers, setLoadingUsers] = useState(false)

  // ---------------- LOAD REGIONS ----------------
  useEffect(() => {
    setLoadingRegions(true)

    fetch("/api/location/regions")
      .then(res => res.json())
      .then((data: Region[]) => {
        setRegions(data)
      })
      .finally(() => setLoadingRegions(false))
  }, [])

  // ---------------- LOAD STATIONS ----------------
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
        setStation("")
      })
      .finally(() => setLoadingStations(false))
  }, [region])

  // ---------------- SEARCH USERS ----------------
  useEffect(() => {
    if (!station || !userSearch) {
      setUsers([])
      return
    }

    const delay = setTimeout(async () => {
      try {
        setLoadingUsers(true)

        const params = new URLSearchParams()
        params.append("stationId", station)
        params.append("q", userSearch)

        const res = await fetch(`/api/user/search?${params}`)
        const data = await res.json()

        setUsers(data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingUsers(false)
      }
    }, 400) // debounce

    return () => clearTimeout(delay)

  }, [userSearch, station])

  // ---------------- EMIT ----------------
  useEffect(() => {
    if (!region || !station || !selectedUser) {
      onChange(null)
      return
    }

    onChange({
      region_id: Number(region),
      station_id: Number(station),
      user_id: selectedUser.user_id
    })
  }, [region, station, selectedUser])

  // ---------------- RESET ----------------
  useEffect(() => {
    setRegion("")
    setStation("")
    setSelectedUser(null)
    setUserSearch("")
    setUsers([])
  }, [resetKey])

  return (
    <div className="space-y-4 w-full">

      <label className="text-sm font-medium text-gray-700">
        {label}
      </label>

      {/* REGION + STATION */}
      <div className="grid md:grid-cols-2 gap-4">

        {/* REGION */}
        <select
          className="w-full border rounded-lg px-3 py-3 text-sm"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          <option value="">
            {loadingRegions ? "Loading regions..." : "- select region -"}
          </option>

          {regions.map((r) => (
            <option key={r.region_id} value={r.region_id}>
              {r.region_name}
            </option>
          ))}
        </select>

        {/* STATION */}
        <select
          className="w-full border rounded-lg px-3 py-3 text-sm"
          value={station}
          onChange={(e) => setStation(e.target.value)}
          disabled={!region}
        >
          <option value="">
            {!region
              ? "Select region first"
              : loadingStations
              ? "Loading stations..."
              : "- select station -"}
          </option>

          {stations.map((s) => (
            <option key={s.station_id} value={s.station_id}>
              {s.station_name}
            </option>
          ))}
        </select>

      </div>

      {/* USER SEARCH */}
      {station && (
        <div className="relative">

          <input
            type="text"
            placeholder="Search user by name or email..."
            value={userSearch}
            onChange={(e) => {
              setUserSearch(e.target.value)
              setSelectedUser(null)
            }}
            className="w-full border rounded-lg px-3 py-3 text-sm"
          />

          {/* DROPDOWN */}
          {userSearch && (
            <div className="absolute z-10 w-full bg-white border mt-1 rounded-lg shadow max-h-60 overflow-y-auto">

              {loadingUsers && (
                <p className="p-3 text-xs text-gray-400">Searching...</p>
              )}

              {!loadingUsers && users.length === 0 && (
                <p className="p-3 text-xs text-gray-400">
                  No user found
                </p>
              )}

              {users.map((u) => (
                <div
                  key={u.user_id}
                  onClick={() => {
                    setSelectedUser(u)
                    setUserSearch(`${u.full_name} (${u.email})`)
                    setUsers([])
                  }}
                  className="p-3 hover:bg-gray-50 cursor-pointer"
                >
                  <p className="text-sm font-medium">{u.full_name}</p>
                  <p className="text-xs text-gray-400">{u.email}</p>
                </div>
              ))}

            </div>
          )}

        </div>
      )}

    </div>
  )
}