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

export async function POST(req: NextRequest) {

    try {

        const session = await getServerSession(authOptions)

        if (!session?.user?.id || !session?.user?.permissions?.length) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }

        if (!hasPermission(session.user.permissions, PERMISSIONS.CREATE_CASE)) {
            return NextResponse.json(
                { error: "Action declined" },
                { status: 403 }
            )
        }

        const userId = BigInt(session.user.id)

        const formData = await req.formData()

        const raw = formData.get("data") as string

        const data = JSON.parse(raw)

        const files = formData.getAll("files") as File[]
        const fileMeta = formData
            .getAll("meta")
            .map((m) => JSON.parse(m as string))

        // -----------------------------------
        // VALIDATION
        // -----------------------------------

        if (!data.caseNumber?.trim()) {
            return NextResponse.json(
                { error: "Case number is required" },
                { status: 400 }
            )
        }

        if (!data.caseType) {
            return NextResponse.json(
                { error: "Case type is required" },
                { status: 400 }
            )
        }

        // CHECK EXISTING CASE

        const existing = await prisma.cases_tbl.findFirst({
            where: {
                OR: [
                    {
                        case_number: data.caseNumber.trim(),
                    },
                    {
                        reference_number: data.referenceNumber.trim(),
                    },
                ],
            },
        })

        if (existing) {
            if (existing.case_number === data.caseNumber.trim()) {
                return NextResponse.json(
                    { success: false, message: "Case number already exists" }
                )
            }

            if (existing.reference_number === data.referenceNumber.trim()) {
                return NextResponse.json(
                    { success: false, message: "Reference number already exists" }
                )
            }
        }

        // CHECK USER
        const user = await prisma.user_tbl.findFirst({
            where: {
                user_id: userId,
                isActive: true,
            },
        })

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" }
            )
        }

        // FILE UPLOAD
        for (let i = 0; i < files.length; i++) {
            const file = files[i]
            const meta = fileMeta[i]
        }

        const uploadedFiles: {
            fileName: string
            fileUrl: string
            title: string
            category: string
            fileType: string
            fileSize: bigint
        }[] = []

        if (files.length > 0) {

            const uploadDir = path.join(
                process.cwd(),
                "public",
                "uploads",
                "cases"
            )

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, {
                    recursive: true,
                })
            }

            for (let i = 0; i < files.length; i++) {
                const file = files[i]
                const meta = fileMeta[i]

                const buffer = Buffer.from(
                    await file.arrayBuffer()
                )

                const storedName =
                    `${Date.now()}-${file.name}`

                const filePath = path.join(
                    uploadDir,
                    storedName
                )

                await fs.promises.writeFile(
                    filePath,
                    buffer
                )

                uploadedFiles.push({
                    fileName: file.name,
                    fileUrl: `/uploads/cases/${storedName}`,

                    title:
                        meta?.title?.trim() ||
                        file.name.replace(/\.[^/.]+$/, ""),

                    category:
                        meta?.category?.trim() ||
                        "GENERAL",

                    fileType: file.type,
                    fileSize: BigInt(file.size),
                })
            }
        }

        // TRANSACTION
        const created = await prisma.$transaction(async (tx) => {

            // CASE
            const createdCase = await tx.cases_tbl.create({

                data: {
                    case_number: data.caseNumber.trim(),
                    reference_number: data.referenceNumber?.trim() || null,
                    primary_party: data.primaryParty?.trim() || null,
                    case_type: data.caseType,
                    incident_type: data.incidentType || null,
                    wildlife_species: data.wildlifeSpecies?.trim() || null,
                    nature_of_claim: data.natureOfClaim?.trim() || null,
                    claimant_id: data.claimantId?.trim() || null,
                    cause_of_action: data.causeOfAction?.trim() || null,
                    cluster_id: Number(data.clusterId),
                    region_id: Number(user.region_id),
                    station_id: Number(user.station_id),
                    created_by_id: userId,
                    court_level: data.courtLevel,
                    court_station: data.courtStation?.trim(),
                    date_filed: new Date(data.dateFiled),

                },

            })

            const amountClaimed = Number(data.amountClaimed || 0)

            const amountAwarded = Number(data.amountAwarded || 0)

            const legalCosts = Number(data.costs || 0)

            const kwsSaving = amountClaimed - amountAwarded - legalCosts

            await tx.caseFinancial.create({

                data: {

                    case_id: BigInt(createdCase.case_id),

                    amount_claimed: amountClaimed,

                    amount_awarded: data.amountAwarded ? amountAwarded : null,

                    costs:
                        data.costs
                            ? legalCosts
                            : null,

                    saving: kwsSaving,
                },

            })

            // PARTIES
            const parties = [

                ...data.plaintiffs
                    .filter((p: string) => p.trim())
                    .map((p: string) => ({
                        case_id:
                            createdCase.case_id,
                        name: p.trim(),
                        type:
                            PartyType.PLAINTIFF,
                    })),

                ...data.defendants
                    .filter((d: string) => d.trim())
                    .map((d: string) => ({
                        case_id:
                            createdCase.case_id,
                        name: d.trim(),
                        type:
                            PartyType.DEFENDANT,
                    })),

            ]

            if (parties.length > 0) {

                await tx.party_tbl.createMany({
                    data: parties,
                })
            }

            // ADVOCATES
            const advocates = [

                ...data.plaintiffAdvocates
                    .filter((a: string) => a.trim())
                    .map((a: string) => ({
                        case_id:
                            createdCase.case_id,
                        name: a.trim(),
                        side:
                            PartyType.PLAINTIFF,
                    })),

                ...data.defendantAdvocates
                    .filter((a: string) => a.trim())
                    .map((a: string) => ({
                        case_id:
                            createdCase.case_id,
                        name: a.trim(),
                        side:
                            PartyType.DEFENDANT,
                    })),

            ]

            if (advocates.length > 0) {
                await tx.advocate_tbl.createMany({
                    data: advocates,
                })
            }

            // -----------------------------------
            // ATTACHMENTS
            // -----------------------------------

            if (uploadedFiles.length > 0) {
                await tx.attachment.createMany({
                    data: uploadedFiles.map(file => ({
                        case_id: BigInt(createdCase.case_id),
                        title: file.title,
                        category: file.category,
                        fileName: file.fileName,
                        fileUrl: file.fileUrl,
                        file_type: file.fileType,
                        file_size: file.fileSize,
                        uploaded_by_id: userId
                    })),

                })
            }

            return createdCase
        }
        )

        // LOG ACTIVITY

        await logActivity({
            userId,
            action: "CREATED_CASE",
            entityId: BigInt(created.case_id),
            entity: EntityType.ACTIVITY,
            description: `created case ${data.caseNumber}`,
            req,

        })

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error(
            "CREATE CASE ERROR:",
            error
        )

        return NextResponse.json(
            {
                error:
                    "Failed to create case",
            },
            { status: 500 }
        )
    }
}