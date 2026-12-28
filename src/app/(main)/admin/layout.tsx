import { AdminSidebar } from "@/components/organisms/AdminNav";
import { requireAdminPage } from "@/lib/auth/admin-guard";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
