// components/dashboard/DashboardSkeleton.tsx

"use client"

export default function DashboardSkeleton() {

  return (
    <div className="space-y-8 animate-pulse">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

        <div className="flex items-center gap-4">

          <div className="w-14 h-14 rounded-2xl bg-gray-200" />

          <div className="space-y-3">
            <div className="h-6 w-72 bg-gray-200 rounded-lg" />
            <div className="h-4 w-52 bg-gray-100 rounded-lg" />
          </div>

        </div>

        {/* <div className="w-44 h-16 bg-gray-100 rounded-2xl border" /> */}

      </div>

      {/* KPI SECTION */}
      <div className="grid md:grid-cols-4 gap-4">

        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border-gray-200 rounded-2xl p-5"
          >

            <div className="flex items-center justify-between">

              <div className="space-y-3">
                <div className="h-4 w-28 bg-gray-200 rounded" />
                <div className="h-8 w-24 bg-gray-300 rounded" />
              </div>

              <div className="w-12 h-12 rounded-xl bg-gray-200" />

            </div>

          </div>
        ))}

      </div>

      {/* SECOND ROW */}
      <div className="grid md:grid-cols-3 gap-4">

        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border-gray-200 rounded-2xl p-5"
          >

            <div className="flex items-center justify-between">

              <div className="space-y-3">
                <div className="h-4 w-32 bg-gray-200 rounded" />
                <div className="h-8 w-36 bg-gray-300 rounded" />
              </div>

              <div className="w-12 h-12 rounded-xl bg-gray-200" />

            </div>

          </div>
        ))}

      </div>

      {/* ROLE SECTION */}
      <div className="bg-white border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <div className="w-10 h-10 rounded-xl bg-gray-200" />

          <div className="h-5 w-56 bg-gray-200 rounded" />

        </div>

        <div className="grid md:grid-cols-4 gap-4">

          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="border-gray-200 rounded-xl p-4"
            >

              <div className="flex items-center justify-between">

                <div className="space-y-3">
                  <div className="h-3 w-24 bg-gray-200 rounded" />
                  <div className="h-6 w-16 bg-gray-300 rounded" />
                </div>

                <div className="w-9 h-9 rounded-lg bg-gray-200" />

              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  )
}