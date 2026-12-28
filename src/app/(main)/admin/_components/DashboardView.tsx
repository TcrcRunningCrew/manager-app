import Link from "next/link";
import { ArrowUpRight, CalendarCheck, Flag, UserCheck, Users, type LucideIcon } from "lucide-react";
import { cn, formatCount } from "@/lib/utils";
import { shortDate, weekdayKo } from "@/lib/time";
import { activityLabel, locationLabel } from "@/lib/domain/meeting/constants";
import { OFTEN_THRESHOLD, RECENT_DAYS, type DashboardData, type Mover } from "@/lib/domain/admin/dashboard";
import { Avatar, Delta, Empty, MetricDelta, Panel, SegmentBar, SegmentDot, type Segment } from "./parts";
import { Gauge } from "./Gauge";

function KpiCard({
  href,
  label,
  value,
  unit,
  icon: Icon,
  children,
}: {
  href: string;
  label: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block rounded-tcrc-xl border border-tcrc-border-subtle bg-tcrc-bg-surface p-4 transition-colors hover:border-tcrc-line active:opacity-70 lg:p-5"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="pt-1 text-tcrc-body text-tcrc-text-secondary">{label}</span>
        <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-tcrc-bg-muted text-tcrc-text-secondary">
          <Icon size={16} />
        </span>
      </span>
      <span className="mt-1 block">
        <span className="text-[28px] font-bold leading-tight">{formatCount(value)}</span>
        <span className="ml-1 text-tcrc-body text-tcrc-text-secondary">{unit}</span>
      </span>
      <span className="mt-2 flex items-center justify-between gap-2 text-tcrc-caption text-tcrc-text-tertiary">
        <span className="min-w-0">{children}</span>
        <ArrowUpRight size={13} aria-hidden className="hidden shrink-0 sm:block" />
      </span>
    </Link>
  );
}

function MoverList({ title, movers, empty }: { title: string; movers: Mover[]; empty: string }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-1 text-tcrc-caption text-tcrc-text-tertiary">{title}</h3>
      {movers.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        <ul className="divide-y divide-tcrc-border-subtle">
          {movers.map((m) => (
            <li key={m.accountId} className="flex items-center gap-3 py-2">
              <Avatar name={m.name} />
              <span className="min-w-0 flex-1 truncate text-tcrc-body font-semibold">{m.name}</span>
              <span className="text-tcrc-caption tabular-nums text-tcrc-text-secondary">
                {m.from} → {m.to}회
              </span>
              <span className="w-12 text-right text-tcrc-caption">
                <Delta value={m.to - m.from} unit="회" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-tcrc-body">
      <dt className="text-tcrc-text-secondary">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

export function DashboardView({ data }: { data: DashboardData }) {
  const { period, change, frequency, pace } = data;
  const monthLabel = `${Number(period.month.slice(5))}월`;
  const activityHref = `/admin/activity?from=${period.start}&to=${period.end}`;
  const reportHref = `/admin/report?from=${period.start}&to=${period.end}`;

  const changeSegments: Segment[] = [
    { label: "늘었어요", value: change.up, unit: "명", tone: 1 },
    { label: "그대로예요", value: change.same, unit: "명", tone: 2 },
    { label: "줄었어요", value: change.down, unit: "명", tone: 3 },
  ];
  const frequencySegments: Segment[] = [
    { label: `${OFTEN_THRESHOLD}번 이상`, value: frequency.often, unit: "명", tone: 1 },
    { label: `1~${OFTEN_THRESHOLD - 1}번`, value: frequency.sometimes, unit: "명", tone: 2 },
    { label: "0번", value: frequency.none, unit: "명", tone: 3 },
  ];
  const topCount = data.top[0]?.count ?? 0;

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-4">
        <KpiCard href="/admin/users" label="크루원" value={data.members.active} unit="명" icon={Users}>
          {data.members.joined > 0 ? `${monthLabel}에 ${data.members.joined}명 합류` : `${monthLabel} 새 크루원 없음`}
        </KpiCard>
        <KpiCard href={reportHref} label="참여 크루원" value={data.participants.value} unit="명" icon={UserCheck}>
          <MetricDelta metric={data.participants} />
        </KpiCard>
        <KpiCard href={activityHref} label="출석" value={data.checkins.value} unit="회" icon={CalendarCheck}>
          <MetricDelta metric={data.checkins} />
        </KpiCard>
        <KpiCard href={reportHref} label="모임" value={data.meetups.value} unit="번" icon={Flag}>
          <MetricDelta metric={data.meetups} />
        </KpiCard>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-3 lg:gap-4">
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-2 lg:gap-4">
          <Panel title="참여 변화" href={reportHref}>
            <SegmentBar segments={changeSegments} />
            <dl className="mt-3 grid grid-cols-3 gap-2">
              {changeSegments.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="flex items-center gap-1.5 text-tcrc-caption text-tcrc-text-secondary">
                    <SegmentDot tone={s.tone} />
                    {s.label}
                  </dt>
                  <dd>
                    <span className="text-tcrc-title1">{s.value}</span>
                    <span className="ml-0.5 text-tcrc-caption text-tcrc-text-secondary">명</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2">
              <MoverList title="많이 줄어든 크루원" movers={change.moversDown} empty="줄어든 크루원이 없어요" />
              <MoverList title="많이 늘어난 크루원" movers={change.moversUp} empty="아직 늘어난 크루원이 없어요" />
            </div>
          </Panel>

          <div className="grid items-stretch gap-3 md:grid-cols-2 lg:gap-4">
            <Panel title="참여 횟수" href={reportHref}>
              <p className="mb-3 text-tcrc-caption text-tcrc-text-secondary">
                <span className="text-tcrc-title1 text-tcrc-text-primary">{data.participants.value}</span>
                <span className="text-tcrc-body"> / {frequency.base}명</span>
                <span className="ml-2">최근 {RECENT_DAYS}일 동안 나온 크루원 가운데</span>
              </p>
              <SegmentBar segments={frequencySegments} />
              <dl className="mt-3 divide-y divide-tcrc-border-subtle">
                {frequencySegments.map((s) => (
                  <div key={s.label} className="flex items-center justify-between py-2 text-tcrc-body">
                    <dt className="flex items-center gap-2 text-tcrc-text-secondary">
                      <SegmentDot tone={s.tone} />
                      {s.label}
                    </dt>
                    <dd className="font-semibold tabular-nums">{s.value}명</dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel title="지난달 전체와 비교">
              {pace.pct === null ? (
                <Empty>지난달 출석 기록이 없어요</Empty>
              ) : (
                <Gauge pct={pace.pct} label={`지난달 ${pace.lastMonthTotal}회 대비`} />
              )}
              <dl className="mt-3 divide-y divide-tcrc-border-subtle">
                <Row label={`${monthLabel} 출석`} value={`${pace.current}회`} />
                {pace.remaining > 0 && <Row label="지난달만큼 되려면" value={`${pace.remaining}회 더`} />}
                <Row label="모임당 평균" value={`${pace.avgHeadcount}명`} />
                {period.isCurrent && <Row label="남은 기간" value={period.daysLeft === 0 ? "오늘까지" : `${period.daysLeft}일`} />}
              </dl>
            </Panel>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
          <Panel title="모임" href={activityHref}>
            <ol className="mb-3 grid grid-cols-7 gap-1">
              {data.week.map((d) => (
                <li key={d.date}>
                  <Link
                    href={`/admin/activity?from=${d.date}&to=${d.date}`}
                    className={cn(
                      "flex h-16 flex-col items-center justify-center gap-0.5 rounded-tcrc-lg text-tcrc-caption active:opacity-60",
                      d.isLast ? "bg-tcrc-text-primary text-tcrc-text-inverted" : "text-tcrc-text-secondary",
                    )}
                  >
                    <span className="text-tcrc-body font-semibold">{d.day}</span>
                    <span>{d.weekday}</span>
                    <span className="sr-only">모임 {d.meetups}번</span>
                    <span
                      aria-hidden
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        d.meetups === 0 ? "bg-transparent" : d.isLast ? "bg-tcrc-text-inverted" : "bg-tcrc-accent",
                      )}
                    />
                  </Link>
                </li>
              ))}
            </ol>
            {data.recentMeetups.length === 0 ? (
              <Empty>{monthLabel}에 열린 모임이 아직 없어요</Empty>
            ) : (
              <ul className="divide-y divide-tcrc-border-subtle border-t border-tcrc-border-subtle">
                {data.recentMeetups.map((m) => (
                  <li key={m.key} className="flex items-center gap-3 py-2.5">
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-tcrc-md bg-tcrc-bg-muted leading-none">
                      <span className="text-tcrc-body font-bold leading-none">{Number(m.date.slice(8))}</span>
                      <span className="mt-0.5 text-[11px] text-tcrc-text-secondary">{weekdayKo(m.date)}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-tcrc-body font-semibold">
                        {locationLabel(m.location)} {activityLabel(m.activity)}
                      </span>
                      <span className="block truncate text-tcrc-caption text-tcrc-text-tertiary">
                        {[m.time, m.host && `${m.host} 개설`].filter(Boolean).join(" · ") || "시간 기록 없음"}
                      </span>
                    </span>
                    <span className="text-tcrc-body font-semibold tabular-nums">{m.headcount}명</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="많이 나온 크루원" href={reportHref}>
            {data.top.length === 0 ? (
              <Empty>첫 출석을 기다리고 있어요</Empty>
            ) : (
              <ol className="flex flex-col gap-3">
                {data.top.map((m, i) => (
                  <li key={m.accountId} className="flex items-center gap-3 text-tcrc-body">
                    <span className="w-3 text-tcrc-caption tabular-nums text-tcrc-text-tertiary">{i + 1}</span>
                    <Avatar name={m.name} />
                    <span className="min-w-0 flex-1 truncate font-semibold">{m.name}</span>
                    <span aria-hidden className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-tcrc-bg-muted">
                      <span className="block h-full rounded-full bg-tcrc-ramp-1" style={{ width: `${(m.count / topCount) * 100}%` }} />
                    </span>
                    <span className="w-9 text-right font-semibold tabular-nums">{m.count}회</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
