import { requireAdminPage } from "@/lib/auth/admin-guard";
import { getCheckoutsPage } from "@/lib/domain/admin/queries";
import { parseYMD } from "@/lib/time";
import { AdminPage } from "@/components/organisms/AdminPage";
import { AdminActivityList } from "./_components/AdminActivityList";

export const metadata = { title: "출석 — T.C.R.C" };

const PAGE_SIZE = 30;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams?: { from?: string | string[]; to?: string | string[] };
}) {
  await requireAdminPage();
  const from = parseYMD(first(searchParams?.from));
  const to = parseYMD(first(searchParams?.to));
  const { items, hasMore } = await getCheckoutsPage({ filter: { from, to }, limit: PAGE_SIZE, offset: 0 });

  return (
    <AdminPage title="출석" subtitle="기록을 누르면 고치거나 지울 수 있어요">
      <AdminActivityList
        initialItems={items}
        initialHasMore={hasMore}
        pageSize={PAGE_SIZE}
        initialFilter={{ from, to }}
      />
    </AdminPage>
  );
}
