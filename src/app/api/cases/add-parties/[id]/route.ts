import fs from "fs"
import path from "path"

import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"

import { logActivity } from "@/lib/logger"

import {
    EntityType,
    PartyType,
} from "@prisma/client"

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {

    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id || !session?.user?.permissions?.length) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!hasPermission(session.user.permissions, PERMISSIONS.UPDATE_CASE)) {
            return NextResponse.json(
                { success: false, message: "Action declined" },
                { status: 403 }
            )
        }

        const userId = BigInt(session.user.id)
        const { id } = await context.params
        const caseId = BigInt(id)

        const body = await req.json()

        const { name, type, }: {
            name: string
            type:
            | "PLAINTIFF"
            | "DEFENDANT"
        } = body

        if (!name?.trim()) {
            return NextResponse.json(
                { success: false, message: "Party name is required"},
                { status: 400 }
            )
        }

        if (!["PLAINTIFF", "DEFENDANT"].includes(type)) {
            return NextResponse.json(
                { success: false, message: "Invalid party type"},
                { status: 400 }
            )
        }

        const existing = await prisma.cases_tbl.findFirst({
            where: { case_id: caseId },
        })

        if (!existing) {
            return NextResponse.json(
                { success: false, message: "Case not found" }
            )
        }

        const created = await prisma.party_tbl.create({
            data: {
                case_id: caseId,
                name: name.trim(),
                type,
            },
        })

        // LOG ACTIVITY

        await logActivity({
            userId,
            action: "ADDED_PARTY",
            entityId: caseId,
            entity: EntityType.CASE,
            description: `added party ${created.name} to case ${existing.case_number}`,
            req,

        })

        return NextResponse.json({success: true, message: "Party added successfully"})

    } catch (error) {
        console.error(
            "CREATE PARTY ERROR:",
            error
        )

        return NextResponse.json(
            {   
                success: false,
                message:
                    "Failed to create party",
            },
            { status: 500 }
        )
    }
}