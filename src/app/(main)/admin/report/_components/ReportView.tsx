import { shortDate } from "@/lib/time";
import { formatCount } from "@/lib/utils";
import type { ReportData, ReportMonth } from "@/lib/domain/admin/report";
import { Empty, Panel } from "../../_components/parts";

function MonthlyBars({ months }: { months: ReportMonth[] }) {
  const max = Math.max(...months.map((m) => m.checkins), 1);
  return (
    <ol className="flex h-44">
      {months.map((m) => (
        <li
          key={m.month}
          title={`${m.month} · 출석 ${m.checkins}회 · 크루원 ${m.participants}명 · 모임 ${m.meetups}번`}
          className="flex min-w-0 flex-1 flex-col"
        >
          <span className="flex min-h-0 flex-1 flex-col items-center justify-end border-b border-tcrc-line px-[2px]">
            <span className="mb-1 text-tcrc-caption tabular-nums text-tcrc-text-secondary">{m.checkins}</span>
            <span
              aria-hidden
              className="w-full max-w-6 rounded-t-tcrc-xs bg-tcrc-ramp-2"
              style={{ height: `${(m.checkins / max) * 84}%` }}
            />
          </span>
          <span className="flex h-7 items-center justify-center whitespace-nowrap text-tcrc-caption text-tcrc-text-tertiary">
            <span className="sr-only">{m.month.slice(0, 4)}년 </span>
            {Number(m.month.slice(5))}월
          </span>
        </li>
      ))}
    </ol>
  );
}

export function ReportView({ report }: { report: ReportData }) {
  const { totals, months, members } = report;
  if (report.rows.length === 0) return <Empty>이 기간에는 출석 기록이 없어요. 기간을 넓혀 보세요.</Empty>;

  const stats = [
    { label: "출석", value: totals.checkins, unit: "회" },
    { label: "참여 크루원", value: totals.participants, unit: "명" },
    { label: "모임", value: totals.meetups, unit: "번" },
    { label: "모임당 평균", value: totals.avgHeadcount, unit: "명" },
  ];

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-tcrc-xl border border-tcrc-border-subtle bg-tcrc-bg-surface p-4">
            <dt className="text-tcrc-body text-tcrc-text-secondary">{s.label}</dt>
            <dd className="mt-1">
              <span className="text-tcrc-title1">{formatCount(s.value)}</span>
              <span className="ml-1 text-tcrc-body text-tcrc-text-secondary">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {months.length > 1 && (
        <Panel title="월별 출석">
          <MonthlyBars months={months} />
        </Panel>
      )}

      <Panel title="크루원별 참여">
        <table className="w-full text-tcrc-body">
          <thead>
            <tr className="border-b border-tcrc-line text-left text-tcrc-caption text-tcrc-text-tertiary">
              <th scope="col" className="pb-2 font-medium">이름</th>
              <th scope="col" className="pb-2 text-right font-medium">참여</th>
              <th scope="col" className="pb-2 text-right font-medium">개설</th>
              <th scope="col" className="pb-2 text-right font-medium">마지막 참여</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tcrc-border-subtle">
            {members.map((m) => (
              <tr key={m.accountId}>
                <th scope="row" className="py-2.5 text-left font-semibold">
                  {m.name} <span className="font-normal text-tcrc-text-tertiary">{m.birthYear}</span>
                </th>
                <td className="text-right tabular-nums">{m.count}회</td>
                <td className="text-right tabular-nums text-tcrc-text-secondary">{m.founded}번</td>
                <td className="text-right tabular-nums text-tcrc-text-secondary">
                  {m.lastDate.slice(2, 4)}.{shortDate(m.lastDate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
