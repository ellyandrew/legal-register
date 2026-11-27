import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJson } from "@/lib/json";

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userId = BigInt(session.user.id)

  const user = await prisma.user_tbl.findUnique({
    where: { user_id: userId },
    include: {
      region: true,
      station: true,
      user_roles: {
        select: {
          role: {
            select: { name: true },
          },
        },
      },
    }
  })

  const roles = user?.user_roles.map(({ role }) => role.name) ?? []
  const profile = roles.includes("LEGAL_OFFICER")
    ? await prisma.advocates_tbl.findUnique({
        where: { user_id: userId },
        include: {
          advocateRegions: {
            include: {
              region: {
                select: { region_id: true, region_name: true },
              },
            },
            orderBy: { region: { region_name: "asc" } },
          },
        },
      })
    : null

  return Response.json(
    safeJson({
      ...user,
      roles,
      profile,
    })
  )
}
