import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireCaseEditor, toBigInt } from "@/lib/helper/caseParties"

export async function GET(req: NextRequest) {
    try {

        const auth = await requireCaseEditor()

        if (!auth.ok) return auth.response

        const { searchParams } = new URL(req.url)

        const search = searchParams.get("search")?.trim() || ""
        const party_id = toBigInt(searchParams.get("party_id"))

        const where: any = { is_active: true }

        if (search) {
            where.full_name = { contains: search }
        }

        if (party_id) {
            where.caseAdvocateTbls = { none: { party_id } }
        }

        const advocates = await prisma.advocates_tbl.findMany({
            where,
            orderBy: { full_name: "asc" },
            take: 20,
            select: {
                public_id: true,
                full_name: true,
                law_firm: true,
                is_external: true,
            },
        })

        return NextResponse.json({ success: true, data: advocates })

    } catch (error) {

        console.error("FETCH ADVOCATE OPTIONS ERROR:", error)

        return NextResponse.json(
            { success: false, message: "Failed to fetch advocates" },
            { status: 500 }
        )
    }
}