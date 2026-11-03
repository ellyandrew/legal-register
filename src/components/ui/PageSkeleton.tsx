"use client"

type PageSkeletonProps = {
    /** Number of placeholder rows displayed in the table */
    rows?: number

    /** Number of table columns */
    columns?: number

    /** Show the page header skeleton */
    showHeader?: boolean

    /** Show the filter panel skeleton */
    showFilters?: boolean

    /** Show the table title and description */
    showTableHeader?: boolean

    /** Show pagination skeleton */
    showPagination?: boolean

    /** Number of filter controls */
    filterCount?: number

    /** Optional custom class */
    className?: string
}

export default function PageSkeleton({
    rows = 8,
    columns = 6,
    showHeader = true,
    showFilters = true,
    showTableHeader = true,
    showPagination = true,
    filterCount = 4,
    className = "",
}: PageSkeletonProps) {
    const pulse = "animate-pulse bg-gray-200 rounded-lg"

    return (
        <div className={`space-y-6 ${className}`}>
            {/* PAGE HEADER */}
            {showHeader && (
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className={`${pulse} w-12 h-12 rounded-2xl`} />

                        <div className="space-y-2">
                            <div className={`${pulse} h-6 w-48`} />
                            <div className={`${pulse} h-4 w-72 max-w-full`} />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <div className={`${pulse} h-10 w-24 rounded-xl`} />
                        <div className={`${pulse} h-10 w-36 rounded-xl`} />
                        <div className={`${pulse} h-10 w-24 rounded-xl`} />
                    </div>
                </div>
            )}

            {/* FILTERS */}
            {showFilters && (
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
                        {Array.from({ length: filterCount }).map((_, index) => (
                            <div
                                key={index}
                                className={`${pulse} h-11 w-full rounded-xl`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* TABLE */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                {/* TABLE HEADER */}
                {showTableHeader && (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 border-b border-gray-200">
                        <div className="space-y-2">
                            <div className={`${pulse} h-5 w-32`} />
                            <div className={`${pulse} h-4 w-56 max-w-full`} />
                        </div>

                        <div className={`${pulse} h-4 w-24`} />
                    </div>
                )}

                {/* TABLE BODY */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-max">
                        <thead className="bg-[#f8f8f3] border-b border-gray-200">
                            <tr>
                                {Array.from({ length: columns }).map((_, index) => (
                                    <th key={index} className="px-6 py-4">
                                        <div
                                            className={`${pulse} h-3 w-20 max-w-full`}
                                        />
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {Array.from({ length: rows }).map((_, rowIndex) => (
                                <tr
                                    key={rowIndex}
                                    className="border-b border-gray-100 last:border-b-0"
                                >
                                    {Array.from({ length: columns }).map((_, colIndex) => (
                                        <td
                                            key={colIndex}
                                            className="px-6 py-5"
                                        >
                                            {colIndex === 0 ? (
                                                <div className="flex items-center gap-3">
                                                    <div className={`${pulse} w-10 h-10 rounded-xl shrink-0`} />

                                                    <div className="space-y-2">
                                                        <div className={`${pulse} h-4 w-32`} />
                                                        <div className={`${pulse} h-3 w-24`} />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div
                                                    className={`${pulse} h-4 ${
                                                        colIndex === columns - 1
                                                            ? "w-20 ml-auto"
                                                            : "w-28"
                                                    } max-w-full`}
                                                />
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}
                {showPagination && (
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-6 py-4 border-t border-gray-200 bg-[#fafbf7]">
                        <div className={`${pulse} h-4 w-56 max-w-full`} />

                        <div className="flex items-center gap-2">
                            <div className={`${pulse} h-10 w-24 rounded-lg`} />
                            <div className={`${pulse} h-4 w-24`} />
                            <div className={`${pulse} h-10 w-24 rounded-lg`} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}