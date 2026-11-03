import { NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"
import { safeJson } from "@/lib/json"

export async function GET() {
    try {
        const regions = await prisma.region_tbl.findMany({
            select: {
                region_id: true,
                region_name: true,

                stations: {
                    select: {
                        station_id: true,
                        station_name: true,
                    },

                    orderBy: {
                        station_name: "asc",
                    },
                },
            },

            orderBy: {
                region_name: "asc",
            },
        })

        const data = regions.map((region) => ({
            region_id: region.region_id,
            region_name: region.region_name,

            stations: region.stations.map((station) => ({
                station_id: station.station_id,
                station_name: station.station_name,
            })),
        }))

        return NextResponse.json(
            safeJson({
                success: true,
                data,
            })
        )
    } catch (error) {
        console.error(
            "UNABLE_TO_LOAD_REGIONS_AND_STATIONS",
            error
        )

        return NextResponse.json(
            {
                success: false,
                message:
                    "Failed to load regions and stations.",
            },
            { status: 500 }
        )
    }
}