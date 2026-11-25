"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Network, AlertCircle } from "lucide-react"
import Select from "@/components/forms/Select"

export type Cluster = {
  cluster_id: number
  name: string
}

type Props = {
  label: string
  resetKey?: number
  value?: number | null
  onChange: (value: Cluster | null) => void
}

export default function ClusterSelect({
  label,
  onChange,
  resetKey,
  value,
}: Props) {
  const [clusters, setClusters] = useState<Cluster[]>([])
  const [internalClusterId, setInternalClusterId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const previousResetKey = useRef(resetKey)
  const isControlled = value !== undefined
  const clusterId = isControlled
    ? value != null
      ? String(value)
      : ""
    : internalClusterId

  // FETCH CLUSTERS
  useEffect(() => {
    let cancelled = false

    async function fetchClusters() {
      setLoading(true)
      setError("")

      try {
        const res = await fetch("/api/forms/courts/clusters-active", {
          cache: "no-store",
        })

        if (!res.ok) {
          throw new Error("Failed to load clusters. Please try again.")
        }

        const data = await res.json()

        if (!cancelled) {
          setClusters(Array.isArray(data?.clusters) ? data.clusters : [])
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "An unexpected error occurred while loading clusters."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchClusters()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (previousResetKey.current === resetKey) {
      return
    }

    previousResetKey.current = resetKey
    setInternalClusterId("")
    onChange(null)
  }, [resetKey, onChange])

  // HANDLE SELECTION
  const handleChange = useCallback(
    (nextId: string) => {
      if (!isControlled) {
        setInternalClusterId(nextId)
      }

      if (!nextId) {
        onChange(null)
        return
      }

      const selected = clusters.find(
        (item) => item.cluster_id === Number(nextId)
      )

      onChange(selected ?? null)
    },
    [clusters, isControlled, onChange]
  )

  // KEEP PARENT STATE SYNCHRONIZED WHEN CLUSTERS LOAD
  useEffect(() => {
    if (!clusterId) return

    const selected = clusters.find(
      (item) => item.cluster_id === Number(clusterId)
    )

    if (selected) {
      onChange(selected)
    }
  }, [clusters, clusterId, onChange])

  return (
    <div className="w-full space-y-2">
      <label className="mb-1 block font-medium text-[#546512]">
        {label}
      </label>

      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#546512]">
          <Network size={18} />
        </div>

        <select
          value={clusterId}
          onChange={(e) => handleChange(e.target.value)}
          disabled={loading || !!error}
          className="
            w-full rounded-xl border border-gray-300 bg-white
            py-3 pl-10 pr-4 text-sm shadow-sm
            focus:border-[#546512] focus:outline-none
            focus:ring-2 focus:ring-[#546512]/20
            disabled:cursor-not-allowed disabled:bg-gray-100
          "
        >
          <option value="">
            {loading
              ? "Loading clusters..."
              : error
                ? "Clusters unavailable"
                : "- select cluster -"}
          </option>

          {clusters.map((item) => (
            <option
              key={item.cluster_id}
              value={item.cluster_id}
            >
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-sm text-red-600">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setError("")
              setClusters([])
              // Reload the component to retry the request if necessary.
            }}
            className="font-medium underline"
          >
            Check again
          </button>
        </div>
      )}
    </div>
  )
}
