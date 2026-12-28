import { requireAdminPage } from "@/lib/auth/admin-guard";
import { loadReport } from "@/lib/services/dashboard";
import { resolveReportRange } from "@/lib/domain/admin/report";
import { formatYMD, todayInKST } from "@/lib/time";
import { AdminPage } from "@/components/organisms/AdminPage";
import { DownloadButton } from "./_components/DownloadButton";
import { RangeForm } from "./_components/RangeForm";
import { ReportView } from "./_components/ReportView";

export const metadata = { title: "기록 조회 — T.C.R.C" };

const PRESETS = [1, 3, 6, 12];
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function AdminReportPage({
  searchParams,
}: {
  searchParams?: { from?: string | string[]; to?: string | string[] };
}) {
  await requireAdminPage();
  const today = todayInKST();
  const from = first(searchParams?.from);
  const to = first(searchParams?.to);
  const result = resolveReportRange(from, to, today);
  const report = result.ok ? await loadReport(result.range) : null;

  const presets = PRESETS.map((months) => ({
    label: months === 12 ? "1년" : `${months}개월`,
    from: formatYMD(today.subtract({ months }).add({ days: 1 })),
    to: formatYMD(today),
  }));
  const range = result.ok ? result.range : { from: from ?? "", to: to ?? "" };

  return (
    <AdminPage
      title="기록 조회"
      subtitle="한 번에 1년까지 볼 수 있어요"
      actions={report && <DownloadButton range={report.range} disabled={report.rows.length === 0} />}
    >
      <RangeForm
        key={`${range.from}~${range.to}`}
        range={range}
        presets={presets}
        max={formatYMD(today)}
        error={result.ok ? null : result.message}
      />
      {report && <ReportView report={report} />}
    </AdminPage>
  );
}
