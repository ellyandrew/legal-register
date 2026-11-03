import type { ReactNode } from "react"

export type SkeletonColumn = {
  type?: "text" | "avatar" | "badge" | "actions"
  width?: string
}

const PULSE = "bg-gray-200 animate-pulse"

function Bar({ className = "" }: { className?: string }) {
  return <div className={`h-4 rounded ${PULSE} ${className}`} />
}

function SkeletonCell({ column }: { column: SkeletonColumn }) {
  switch (column.type) {

    case "avatar":
      return (
        <div className="flex items-center gap-4">
          <div className={`w-11 h-11 rounded-xl shrink-0 ${PULSE}`} />
          <div className="space-y-2">
            <Bar className={column.width ?? "w-32"} />
            <div className={`h-3 w-24 rounded ${PULSE}`} />
          </div>
        </div>
      )

    case "badge":
      return (
        <div className={`h-6 rounded-full ${PULSE} ${column.width ?? "w-24"}`} />
      )

    case "actions":
      return (
        <div className="flex justify-end gap-2">
          <div className={`w-9 h-9 rounded-lg ${PULSE}`} />
          <div className={`w-9 h-9 rounded-lg ${PULSE}`} />
        </div>
      )

    default:
      return <Bar className={column.width ?? "w-full"} />
  }
}

function normalize(columns: number | SkeletonColumn[]): SkeletonColumn[] {
  return typeof columns === "number"
    ? Array.from({ length: columns }, () => ({ type: "text" as const }))
    : columns
}

// -----------------------------------
// 1. ROWS (inside <tbody>)
// -----------------------------------

type RowsProps = {
  columns: number | SkeletonColumn[]
  rows?: number
}

export function TableRowsSkeleton({ columns, rows = 8 }: RowsProps) {
  const cols = normalize(columns)

  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr
          key={i}
          aria-hidden="true"
          className="border-b border-gray-100"
        >
          {cols.map((column, j) => (
            <td key={j} className="px-6 py-5">
              <SkeletonCell column={column} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

// -----------------------------------
// 2. WHOLE PAGE (loading.tsx)
// -----------------------------------

type PageProps = {
  columns: number | SkeletonColumn[]
  /** real header labels, so the table head does not flicker (optional) */
  headers?: string[]
  /** number of select filters next to the search box */
  filters?: number
  rows?: number
  /** extra content rendered under the table, optional */
  children?: ReactNode
}

export function ListPageSkeleton({
  columns,
  headers,
  filters = 2,
  rows = 8,
  children,
}: PageProps) {
  const cols = normalize(columns)

  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading"
    >

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={`w-12 h-12 rounded-2xl ${PULSE}`} />
          <div className="space-y-2">
            <div className={`h-7 w-56 rounded ${PULSE}`} />
            <Bar className="w-80 max-w-full h-4" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className={`h-10 w-24 rounded-xl ${PULSE}`} />
          <div className={`h-10 w-32 rounded-xl ${PULSE}`} />
          <div className={`h-10 w-24 rounded-xl ${PULSE}`} />
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2">
          <div className={`h-11 rounded-xl xl:col-span-2 ${PULSE}`} />

          {Array.from({ length: filters }).map((_, i) => (
            <div key={i} className={`h-11 rounded-xl ${PULSE}`} />
          ))}

          <div className={`h-11 w-14 rounded-xl ${PULSE}`} />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="space-y-2">
            <Bar className="w-40" />
            <div className={`h-3 w-56 rounded ${PULSE}`} />
          </div>
          <Bar className="w-20" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#f8f8f3] border-b border-gray-200">
              <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                {cols.map((_, i) => (
                  <th
                    key={i}
                    className={`px-6 py-4 font-semibold ${
                      i === cols.length - 1 ? "text-right" : ""
                    }`}
                  >
                    {headers?.[i] ?? (
                      <div
                        className={`h-3 w-16 rounded ${PULSE} ${
                          i === cols.length - 1 ? "ml-auto" : ""
                        }`}
                      />
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <TableRowsSkeleton columns={cols} rows={rows} />
            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-gray-200 bg-[#fafbf7]">
          <Bar className="w-48" />
          <div className="flex items-center gap-2">
            <div className={`h-10 w-20 rounded-lg ${PULSE}`} />
            <div className={`h-10 w-28 rounded-lg ${PULSE}`} />
            <div className={`h-10 w-20 rounded-lg ${PULSE}`} />
          </div>
        </div>

      </div>

      {children}

    </div>
  )
}