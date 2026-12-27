import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getAdminOverview } from "@/lib/admin-db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const adminEmail = await getAuthenticatedAdmin();
  const initialData = adminEmail ? await getAdminOverview() : null;

  return (
    <AdminDashboard
      initialAuthenticated={Boolean(adminEmail)}
      initialAdminEmail={adminEmail}
      initialData={
        initialData
          ? {
              stats: initialData.stats,
              products: initialData.products,
              orders: initialData.orders,
              dbSource: initialData.dbSource as "postgres" | "fallback",
            }
          : null
      }
    />
  );
}
