import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

import LegalDashboard from "./components/LegalDashboard"
import SuperAdminDashboard from "./components/SuperAdminDashboard"

export default async function DashboardPage() {

  const session = await getServerSession(authOptions);

  const roles: string[] = session?.user?.roles || [];

  const isSuperAdmin = roles.includes("SUPER_ADMIN")
 
  if (isSuperAdmin) {
    return <SuperAdminDashboard />
  }
  return <LegalDashboard />
}