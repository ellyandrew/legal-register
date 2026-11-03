import { prisma } from "@/lib/prisma";
import { EventAction, EntityType } from "./constants/activity";

type ChangeItem = {
  field: string
  label?: string
  from?: any
  to?: any
  added?: any[]
  removed?: any[]
}

type LogMeta = {
  changes: ChangeItem[]
}

type LogParams = {
  userId: bigint
  action: EventAction
  entity: EntityType
  entityId?: bigint
  description?: string
  meta?: LogMeta
  req?: any
}

export async function logActivity({
  userId,
  action,
  entity,
  entityId,
  description,
  meta,
  req
}: LogParams) {

  try {
    // Extract IP
    const ip = req?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() || null;

    // Extract user agent
    const userAgent = req?.headers?.get("user-agent") || null;

    await prisma.event_log_tbl.create({
      data: {
        user_id: userId,
        action,
        entity,
        entity_id: entityId ?? null,
        description,
        meta: meta ?? undefined,
        ip_address: ip,
        user_agent: userAgent
      }
    })
  } catch (err) {
    console.error("Logging failed", err)
  }
}