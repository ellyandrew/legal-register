export default function ClusterListSkeleton() {
  return (
    <div className="space-y-4">

      {[...Array(5)].map((_, i) => (

        <div
          key={i}
          className="border border-[#e5e7eb] rounded-3xl p-5 animate-pulse bg-white"
        >

          <div className="flex items-start justify-between gap-4">

            {/* LEFT */}
            <div className="flex-1">

              <div className="flex items-start gap-4">

                {/* ICON */}
                <div className="w-14 h-14 rounded-2xl bg-gray-200" />

                {/* TEXT */}
                <div className="flex-1 space-y-3">

                  <div className="h-4 w-52 bg-gray-200 rounded" />

                  <div className="flex gap-2">

                    <div className="h-5 w-20 bg-gray-200 rounded-full" />

                    <div className="h-5 w-16 bg-gray-200 rounded-full" />

                  </div>

                  <div className="h-3 w-32 bg-gray-100 rounded" />

                </div>

              </div>

              {/* DESCRIPTION */}
              <div className="mt-5 space-y-2">

                <div className="h-3 bg-gray-100 rounded w-full" />

                <div className="h-3 bg-gray-100 rounded w-[90%]" />

                <div className="h-3 bg-gray-100 rounded w-[70%]" />

              </div>

            </div>

            {/* ACTIONS */}
            <div className="flex gap-2">

              <div className="w-11 h-11 rounded-2xl bg-gray-200" />

              <div className="w-11 h-11 rounded-2xl bg-gray-200" />

            </div>

          </div>

        </div>

      ))}

    </div>
  )
}