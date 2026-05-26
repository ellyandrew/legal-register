"use client"

export default function UserDetailsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div className="space-y-3">
          <div className="h-8 w-64 bg-gray-200 rounded-xl" />
          <div className="h-4 w-40 bg-gray-100 rounded-lg" />
        </div>

        <div className="h-10 w-36 bg-gray-200 rounded-xl" />
      </div>

      {/* TOP GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* USER OVERVIEW */}
        <div className="lg:col-span-2 bg-white border rounded-2xl p-6 space-y-6">

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gray-200" />

            <div className="space-y-2 flex-1">
              <div className="h-5 w-48 bg-gray-200 rounded-lg" />
              <div className="h-4 w-28 bg-gray-100 rounded-lg" />
            </div>

            <div className="h-8 w-24 bg-gray-200 rounded-full" />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-gray-100"
              />
            ))}
          </div>

          <div className="space-y-4">
            <div className="h-20 bg-gray-100 rounded-xl" />
            <div className="h-20 bg-gray-100 rounded-xl" />
          </div>
        </div>

        {/* ROLE + STATUS */}
        <div className="space-y-6">

          <div className="bg-white border rounded-2xl p-6 space-y-4">
            <div className="h-5 w-40 bg-gray-200 rounded-lg" />

            <div className="h-12 bg-gray-100 rounded-xl" />

            <div className="h-10 bg-gray-200 rounded-xl" />
          </div>

          <div className="bg-white border rounded-2xl p-6 space-y-4">
            <div className="h-5 w-32 bg-gray-200 rounded-lg" />

            <div className="h-16 bg-gray-100 rounded-xl" />
            <div className="h-16 bg-gray-100 rounded-xl" />
          </div>

        </div>
      </div>

      {/* CASES + LOGS */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* CREATED CASES */}
        <PanelSkeleton />

        {/* ASSIGNED CASES */}
        <PanelSkeleton />

        {/* LOGS */}
        <PanelSkeleton tall />
      </div>

    </div>
  )
}

/* ---------------- PANEL ---------------- */

function PanelSkeleton({
  tall = false,
}: {
  tall?: boolean
}) {
  return (
    <div
      className={`bg-white border rounded-2xl p-6 space-y-4 ${
        tall ? "min-h-[520px]" : "min-h-[420px]"
      }`}
    >
      <div className="flex justify-between items-center">
        <div className="h-5 w-36 bg-gray-200 rounded-lg" />
        <div className="h-4 w-20 bg-gray-100 rounded-lg" />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="border rounded-xl p-4 space-y-3"
          >
            <div className="h-4 w-40 bg-gray-200 rounded" />
            <div className="h-3 w-24 bg-gray-100 rounded" />
            <div className="h-3 w-full bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}