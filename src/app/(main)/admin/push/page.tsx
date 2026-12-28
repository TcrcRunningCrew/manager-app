import { requireAdminPage } from "@/lib/auth/admin-guard";
import { getAdminPushStatus } from "@/lib/domain/admin/queries";
import { AdminPage } from "@/components/organisms/AdminPage";
import { AdminPushSettings } from "./_components/AdminPushSettings";

export const metadata = { title: "알림 — T.C.R.C" };

export default async function AdminPushPage() {
  await requireAdminPage();
  const admins = await getAdminPushStatus();
  const subscribed = admins.filter((a) => a.hasSub).length;

  return (
    <AdminPage title="알림" subtitle={`운영진 ${admins.length}명 가운데 ${subscribed}명이 받고 있어요`}>
      <AdminPushSettings admins={admins} />
    </AdminPage>
  );
}
