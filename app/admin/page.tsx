import { requireAdminPage } from "@/lib/admin-auth"
import AdminDashboard from "./admin-dashboard"
import { loadAdminData } from "./data"

export const dynamic = "force-dynamic"
// Server actions on this page send email batches; give them room.
export const maxDuration = 60

export default async function AdminPage() {
  await requireAdminPage()
  const data = await loadAdminData()
  return <AdminDashboard data={data} />
}
