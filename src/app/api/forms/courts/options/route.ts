import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

export async function GET(req: NextRequest) {
    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        const { searchParams } = new URL(req.url)

        const court_type = searchParams.get("court_type")?.trim() || ""

        if (!court_type) {
            return NextResponse.json([])
        }

        const courts = await prisma.court_tbl.findMany({
            where: { court_type },
            orderBy: { court_name: "asc" },
            take: 1000,
            select: {
                court_id: true,
                court_name: true,
                location: true,
            },
        })

        return NextResponse.json(courts)

    } catch (error) {

        console.error("FETCH COURT OPTIONS ERROR:", error)

        return NextResponse.json(
            { error: "Failed to fetch courts" },
            { status: 500 }
        )
    }
}