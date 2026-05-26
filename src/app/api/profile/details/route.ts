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
    }
  })

  return Response.json(safeJson(user));
}