import { CaseActivityStatus, Prisma } from "@prisma/client"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@/lib/permissionKeys"
import { safeJson } from "@/lib/json"
import {
  ACTIVITY_STATUSES,
  ACTIVITY_TYPES,
} from "@/lib/constants/caseTracking"

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_ZONE_OFFSET = "+03:00"

function dateBoundary(value: string, endOfDay = false) {
  if (!DATE_PATTERN.test(value)) return null

  const date = new Date(
    `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}${TIME_ZONE_OFFSET}`,
  )

  return Number.isNaN(date.getTime()) ? null : date
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const permissions = session.user.permissions ?? []
    const canViewActivities = hasPermission(
      permissions,
      [PERMISSIONS.VIEW_CASE_ACTIVITIES, PERMISSIONS.VIEW_CASE],
    )

    if (!canViewActivities) {
      return NextResponse.json({ message: "Action declined" }, { status: 403 })
    }

    const userId = BigInt(session.user.id)
    const activeUser = await prisma.user_tbl.findFirst({
      where: { user_id: userId, isActive: true },
      select: {
        region_id: true,
        station_id: true,
        user_roles: { select: { role: { select: { name: true } } } },
      },
    })

    if (!activeUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    const roles = activeUser.user_roles.map(({ role }) => role.name)
    const unrestricted =
      hasPermission(permissions, PERMISSIONS.VIEW_ALL_CASES) ||
      roles.some((role) =>
        [
          "SUPER_ADMIN",
          "HOD_LEGAL",
          "CASE_WORKFLOW_OFFICER",
          "CASE_RECORDS_OFFICER",
          "LEGAL_CLERK",
        ].includes(role),
      )
    const assignedCasesOnly =
      !unrestricted && roles.includes("LEGAL_OFFICER")
    const regionScoped =
      !unrestricted &&
      !assignedCasesOnly &&
      (hasPermission(permissions, PERMISSIONS.VIEW_REGION_CASES) ||
        roles.includes("REGIONAL_LEGAL_OFFICER"))
    const stationScoped =
      !unrestricted &&
      !assignedCasesOnly &&
      !regionScoped &&
      (hasPermission(permissions, PERMISSIONS.VIEW_STATION_CASES) ||
        roles.includes("LEGAL_CLERK"))

    const caseWhere: Prisma.cases_tblWhereInput = {}

    if (regionScoped || stationScoped) {
      if (!activeUser.region_id) {
        return NextResponse.json(
          { message: "Your user account has no assigned region" },
          { status: 403 },
        )
      }

      caseWhere.region_id = activeUser.region_id
    }

    if (stationScoped) {
      if (!activeUser.station_id) {
        return NextResponse.json(
          { message: "Your user account has no assigned station" },
          { status: 403 },
        )
      }

      caseWhere.station_id = activeUser.station_id
    }

    if (assignedCasesOnly || (!unrestricted && !regionScoped && !stationScoped)) {
      caseWhere.assigned_to_id = userId
    }

    const { searchParams } = request.nextUrl
    const activityType = searchParams.get("type") ?? ""
    const activityStatus = searchParams.get("status") ?? ""
    const fromDateValue = searchParams.get("fromDate") ?? ""
    const toDateValue = searchParams.get("toDate") ?? ""
    const page = Number(searchParams.get("page") ?? "1")
    const pageSize = 20

    if (activityType && !ACTIVITY_TYPES.includes(activityType)) {
      return NextResponse.json(
        { message: "Invalid activity type filter" },
        { status: 400 },
      )
    }

    if (activityStatus && !ACTIVITY_STATUSES.includes(activityStatus)) {
      return NextResponse.json(
        { message: "Invalid activity status filter" },
        { status: 400 },
      )
    }

    if (!Number.isInteger(page) || page < 1) {
      return NextResponse.json({ message: "Invalid page" }, { status: 400 })
    }

    const fromDate = fromDateValue ? dateBoundary(fromDateValue) : null
    const toDate = toDateValue ? dateBoundary(toDateValue, true) : null

    if ((fromDateValue && !fromDate) || (toDateValue && !toDate)) {
      return NextResponse.json(
        { message: "Enter valid date filters using YYYY-MM-DD" },
        { status: 400 },
      )
    }

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        { message: "The start date must be on or before the end date" },
        { status: 400 },
      )
    }

    const where: Prisma.case_activity_tblWhereInput = {
      ...(activityType ? { activity_type: activityType } : {}),
      ...(activityStatus
        ? { activity_status: activityStatus as CaseActivityStatus }
        : {}),
      ...((fromDate || toDate) && {
        scheduled_at: {
          ...(fromDate ? { gte: fromDate } : {}),
          ...(toDate ? { lte: toDate } : {}),
        },
      }),
      case_register: { is: caseWhere },
    }

    const [activities, total] = await Promise.all([
      prisma.case_activity_tbl.findMany({
        where,
        orderBy: [
          { scheduled_at: "desc" },
          { created_at: "desc" },
        ],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          activity_id: true,
          activity_title: true,
          activity_type: true,
          activity_status: true,
          scheduled_at: true,
          description: true,
          location: true,
          case_register: {
            select: {
              public_id: true,
              case_number: true,
              reference_number: true,
              assignedTo: { select: { full_name: true } },
              region: { select: { region_name: true } },
              station: { select: { station_name: true } },
            },
          },
        },
      }),
      prisma.case_activity_tbl.count({ where }),
    ])

    return NextResponse.json(
      safeJson({
        success: true,
        data: activities,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      }),
    )
  } catch (error) {
    console.error("FETCH GLOBAL CASE ACTIVITIES ERROR:", error)

    return NextResponse.json(
      { message: "Failed to load case activities" },
      { status: 500 },
    )
  }
}
