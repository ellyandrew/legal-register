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

        const { name, side, }: {
            name: string
            side:
            | "PLAINTIFF"
            | "DEFENDANT"
        } = body

        if (!name?.trim()) {
            return NextResponse.json(
                { success: false, message: "Advocate name is required"},
                { status: 400 }
            )
        }

        if (!["PLAINTIFF", "DEFENDANT"].includes(side)) {
            return NextResponse.json(
                { success: false, message: "Invalid advocate side"},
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

        const created = await prisma.advocate_tbl.create({
            data: {
                case_id: caseId,
                name: name.trim(),
                side,
            },
        })

        // LOG ACTIVITY

        await logActivity({
            userId,
            action: "ADDED_ADVOCATE",
            entityId: caseId,
            entity: EntityType.CASE,
            description: `added advocate ${created.name} to case ${existing.case_number}`,
            req,

        })

        return NextResponse.json({success: true, message: "Advocate added successfully"})

    } catch (error) {
        console.error(
            "CREATE ADVOCATE ERROR:",
            error
        )

        return NextResponse.json(
            {   
                success: false,
                message:
                    "Failed to create advocate",
            },
            { status: 500 }
        )
    }
}