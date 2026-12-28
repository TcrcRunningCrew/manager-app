import { requireAdminPage } from "@/lib/auth/admin-guard";
import { getAllUsers } from "@/lib/domain/admin/queries";
import { AdminPage } from "@/components/organisms/AdminPage";
import { AdminUserList } from "./_components/AdminUserList";

export const metadata = { title: "크루원 — T.C.R.C" };

export default async function AdminUsersPage() {
  const accountId = await requireAdminPage();
  const users = await getAllUsers();
  const activeCount = users.filter((u) => u.activation).length;

  return (
    <AdminPage title="크루원" subtitle={`활성 ${activeCount}명 · 전체 ${users.length}명`}>
      <AdminUserList users={users} currentAccountId={accountId} />
    </AdminPage>
  );
}
