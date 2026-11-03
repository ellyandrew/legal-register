import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { CaseStatus } from "@prisma/client"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { hasPermission } from "@/lib/permissions"

export const CASE_ROLES = {
  CLERK: "LEGAL_CLERK",
  RECORDS: "CASE_RECORDS_OFFICER",
  WORKFLOW: "CASE_WORKFLOW_OFFICER",
} as const

// view     - read the case
// records  - change details, parties, advocates, documents (clerk, records officer)
// workflow - change status and stage (workflow officer)
export type CaseNeed = "view" | "records" | "workflow"

const reject = (status: number, message: string) => ({
  ok: false as const,
  response: NextResponse.json({ success: false, message }, { status }),
})

export async function getCaseAccess(publicId: string, need: CaseNeed = "view") {

  const session = await getServerSession(authOptions)

  if (!session?.user?.id || !session?.user?.permissions?.length) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  const permissions = session.user.permissions
  const actorId = BigInt(session.user.id)

  const found = await prisma.cases_tbl.findUnique({
    where: { public_id: publicId },
    select: {
      case_id: true,
      public_id: true,
      status: true,
      case_stage: true,
      created_by_id: true,
      cluster_id: true,
      reference_number: true,
      case_number: true,
    },
  })

  if (!found) return reject(404, "Case not found")

  const isDraft = found.status === CaseStatus.DRAFT

  let canEditRecords = false
  let canEditWorkflow = false

  if (isDraft) {

    // A draft is private to the person who started it
    // and is finished in the registration wizard.
    if (found.created_by_id !== actorId) {
      return reject(403, "This draft belongs to another user")
    }

    if (!hasPermission(permissions, PERMISSIONS.CREATE_CASE)) {
      return reject(403, "Action denied")
    }

    canEditRecords = true

  } else {

    if (!hasPermission(permissions, PERMISSIONS.VIEW_CASE)) {
      return reject(403, "Action not allowed")
    }

    const user = await prisma.user_tbl.findFirst({
      where: { user_id: actorId, isActive: true },
      select: {
        user_roles: {
          select: { role: { select: { name: true } } },
        },
      },
    })

    if (!user) return reject(404, "User not found")

    const roles = user.user_roles.map((ur) => ur.role.name)

    const canUpdate = hasPermission(permissions, PERMISSIONS.UPDATE_CASE)

    canEditRecords =
      canUpdate &&
      (roles.includes(CASE_ROLES.CLERK) || roles.includes(CASE_ROLES.RECORDS))

    canEditWorkflow = canUpdate && roles.includes(CASE_ROLES.WORKFLOW)
  }

  if (need === "records" && !canEditRecords) {
    return reject(403, "Action not allowed")
  }

  if (need === "workflow" && !canEditWorkflow) {
    return reject(403, "Action not allowed")
  }

  return {
    ok: true as const,
    actorId,
    case_id: found.case_id,
    public_id: found.public_id,
    cluster_id: found.cluster_id,
    reference_number: found.reference_number,
    case_number: found.case_number,
    status: found.status,
    case_stage: found.case_stage,
    is_draft: isDraft,
    canEditRecords,
    canEditWorkflow,
  }
}