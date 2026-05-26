// components/cases/CaseDetailsSkeleton.tsx

"use client"

export default function CaseDetailsSkeleton() {

  return (
    <div className="space-y-6 animate-pulse">

      {/* HEADER */}
      <div className="bg-white border border-gray-200 rounded-3xl p-6">

        <div className="flex items-center justify-between">

          <div className="space-y-3">

            <div className="h-6 w-72 bg-gray-200 rounded-lg" />

            <div className="h-4 w-40 bg-gray-200 rounded-lg" />

          </div>

          <div className="flex gap-3">

            <div className="h-11 w-32 bg-gray-200 rounded-xl" />

            <div className="h-11 w-28 bg-gray-200 rounded-xl" />

          </div>

        </div>

      </div>

      {/* TABS */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3 flex gap-3">

        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-28 bg-gray-200 rounded-xl"
          />
        ))}

      </div>

      {/* BODY */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="xl:col-span-2 bg-white border border-gray-200 rounded-3xl p-6 space-y-6">

          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="space-y-2"
            >
              <div className="h-4 w-32 bg-gray-200 rounded" />
              <div className="h-5 w-full bg-gray-100 rounded-lg" />
            </div>
          ))}

        </div>

        {/* RIGHT */}
        <div className="space-y-6">

          <div className="bg-white border border-gray-200 rounded-3xl p-6 space-y-4">

            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-14 bg-gray-100 rounded-xl"
              />
            ))}

          </div>

          <div className="bg-white border border-gray-200 rounded-3xl p-6 space-y-4">

            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 bg-gray-100 rounded-xl"
              />
            ))}

          </div>

        </div>

      </div>

    </div>
  )
}