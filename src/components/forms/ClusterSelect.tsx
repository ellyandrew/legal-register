"use client"

import { useEffect, useState } from "react"
import { Network } from "lucide-react"

type Cluster = {
  cluster_id: number
  name: string
  description: string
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
  const [clusterId, setClusterId] = useState<string>(
    value ? String(value) : ""
  )

  const [loading, setLoading] = useState(false)

  // FETCH CLUSTERS
  useEffect(() => {

    if (clusters.length > 0) return

    setLoading(true)

    fetch("/api/settings/clusters/list")
      .then(res => res.json())
      .then((data) => {
        setClusters(data?.clusters || [])
      })
      .catch((err) => {
        console.error("Failed to fetch clusters", err)
      })
      .finally(() => setLoading(false))

  }, [])

  // HANDLE CHANGE
  useEffect(() => {

    if (!clusterId) {
      onChange(null)
      return
    }

    const selected = clusters.find(
      c => c.cluster_id === Number(clusterId)
    )

    onChange(selected || null)

  }, [clusterId, clusters])

  // RESET
  useEffect(() => {
    setClusterId("")
  }, [resetKey])

  return (
    <div className="space-y-2 w-full">

      {/* LABEL */}
      <label className="mb-1 block font-medium text-[#546512]">
        {label}
      </label>

      {/* SELECT */}
      <div className="relative">

        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#546512]">
          <Network size={18} />
        </div>

        <select
          value={clusterId}
          onChange={(e) => setClusterId(e.target.value)}
          disabled={loading}
          className="
            w-full rounded-xl border border-gray-300 bg-white
            py-2 pl-10 pr-4 text-sm shadow-sm
            focus:outline-none focus:ring-2 focus:ring-[#546512]/20
            focus:border-[#546512]
            disabled:bg-gray-100 disabled:cursor-not-allowed
          "
        >
          <option value="">
            {loading
              ? "Loading clusters..."
              : "- select cluster -"}
          </option>

          {clusters.map((cluster) => (
            <option
              key={cluster.cluster_id}
              value={cluster.cluster_id}
            >
              {cluster.name}
            </option>
          ))}
        </select>
      </div>

      {/* HELPER TEXT */}
      {/* <p className="text-xs text-gray-500">
        Select the legal cluster/category assigned to this case.
      </p> */}
    </div>
  )
}