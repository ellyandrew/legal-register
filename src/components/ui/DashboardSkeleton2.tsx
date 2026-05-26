"use client"

export default function DashboardSkeleton2() {
  return (
    <div className="space-y-8 animate-pulse">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

        <div className="flex items-center gap-4">

          <div className="w-14 h-14 rounded-2xl bg-gray-200" />

          <div className="space-y-3">
            <div className="h-7 w-72 rounded bg-gray-200" />
            <div className="h-4 w-52 rounded bg-gray-100" />
          </div>

        </div>

        <div className="w-44 h-20 rounded-2xl bg-gray-100" />

      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-200 p-6"
          >

            <div className="flex items-start justify-between">

              <div className="space-y-3">
                <div className="h-4 w-24 rounded bg-gray-200" />
                <div className="h-8 w-28 rounded bg-gray-300" />
              </div>

              <div className="w-12 h-12 rounded-xl bg-gray-200" />

            </div>

            <div className="mt-6 h-4 w-40 rounded bg-gray-100" />

          </div>
        ))}

      </div>

      {/* SECOND GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* STATUS OVERVIEW */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-gray-200 p-6">

          <div className="flex items-center justify-between">

            <div className="space-y-3">
              <div className="h-5 w-52 rounded bg-gray-200" />
              <div className="h-4 w-72 rounded bg-gray-100" />
            </div>

            <div className="w-8 h-8 rounded bg-gray-200" />

          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-8">

            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-100 p-5"
              >

                <div className="h-4 w-24 rounded bg-gray-200" />

                <div className="h-8 w-16 rounded bg-gray-300 mt-4" />

              </div>
            ))}

          </div>

        </div>

        {/* QUICK ACTIONS */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">

          <div className="space-y-3">
            <div className="h-5 w-40 rounded bg-gray-200" />
            <div className="h-4 w-52 rounded bg-gray-100" />
          </div>

          <div className="mt-6 space-y-4">

            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 rounded-2xl border border-gray-100 bg-gray-50"
              />
            ))}

          </div>

        </div>

      </div>

      {/* THIRD GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-200 p-6"
          >

            <div className="space-y-3 mb-6">
              <div className="h-5 w-52 rounded bg-gray-200" />
              <div className="h-4 w-64 rounded bg-gray-100" />
            </div>

            <div className="space-y-4">

              {Array.from({ length: 4 }).map((__, idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-2xl border border-gray-100 bg-gray-50"
                />
              ))}

            </div>

          </div>
        ))}

      </div>

    </div>
  )
}