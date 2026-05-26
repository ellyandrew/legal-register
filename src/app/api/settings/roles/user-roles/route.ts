import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {

    const roles = await prisma.roles.findMany({
      select: {
        role_id: true,
        name: true
      },
      orderBy: {
        role_id: "desc"
      }
    })

    return NextResponse.json(roles)

  } catch (error) {

    console.error(error)

    return NextResponse.json(
      { error: "Failed to load roles" },
      { status: 500 }
    )
  }
}