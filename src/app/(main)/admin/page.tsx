import { cookies } from "next/headers";
import { requireAdminPage } from "@/lib/auth/admin-guard";
import { getPushSubscription } from "@/lib/domain/push/subscriptions";
import { loadDashboard } from "@/lib/services/dashboard";
import { AdminPage } from "@/components/organisms/AdminPage";
import { DashboardView } from "./_components/DashboardView";
import { MonthNav } from "./_components/MonthNav";
import { PushOptInCard } from "./_components/PushOptInCard";
import { PUSH_CARD_COOKIE } from "./_components/pushCard";

export const metadata = { title: "운영 개요 — T.C.R.C" };

export default async function AdminDashboardPage({ searchParams }: { searchParams?: { month?: string | string[] } }) {
  const accountId = await requireAdminPage();
  const month = typeof searchParams?.month === "string" ? searchParams.month : null;
  const dismissed = cookies().has(PUSH_CARD_COOKIE);
  const [data, showPushCard] = await Promise.all([
    loadDashboard(month),
    // 안내 카드 때문에 대시보드가 실패하지 않도록, 확인하지 못하면 숨긴다.
    dismissed ? false : getPushSubscription(accountId).then((s) => s === null, () => false),
  ]);
  const { period } = data;
  const compareMonth = `${Number(period.compareStart.slice(5, 7))}월`;
  const comparison = period.isCurrent
    ? `${compareMonth} ${Number(period.compareEnd.slice(8))}일까지와 비교`
    : `${compareMonth} 전체와 비교`;

  return (
    <AdminPage
      title="개요"
      subtitle={comparison}
      actions={<MonthNav month={period.month} previousMonth={period.previousMonth} nextMonth={period.nextMonth} />}
    >
      {showPushCard && <PushOptInCard />}
      <DashboardView data={data} />
    </AdminPage>
  );
}
