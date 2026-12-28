import { Temporal } from "temporal-polyfill";
import { parseYMD } from "@/lib/time";
import type { AttendanceRow, MemberRow } from "./attendance";
import { groupMeetups, type Meetup, type Person } from "./dashboard";

export type ReportRange = { from: string; to: string };
export type ReportRangeResult = { ok: true; range: ReportRange } | { ok: false; message: string };

export type ReportMonth = { month: string; checkins: number; participants: number; meetups: number };
export type ReportMember = Person & {
  count: number;
  founded: number;
  lastDate: string;
  byMonth: Record<string, number>;
};

export type ReportData = {
  range: ReportRange;
  totals: { checkins: number; participants: number; meetups: number; avgHeadcount: number };
  months: ReportMonth[];
  members: ReportMember[];
  meetups: Meetup[];
  rows: AttendanceRow[];
};

/** 기본은 최근 3개월. 한 번에 최대 1년까지 조회한다. */
export function resolveReportRange(
  from: string | null | undefined,
  to: string | null | undefined,
  today: Temporal.PlainDate,
): ReportRangeResult {
  if (!from && !to) {
    return { ok: true, range: { from: today.subtract({ months: 3 }).add({ days: 1 }).toString(), to: today.toString() } };
  }
  const start = parseYMD(from);
  const end = parseYMD(to);
  if (!start || !end) return { ok: false, message: "시작일과 종료일을 모두 골라 주세요." };
  if (start > end) return { ok: false, message: "시작일을 종료일보다 이른 날로 골라 주세요." };
  const limit = Temporal.PlainDate.from(start).add({ years: 1 });
  if (Temporal.PlainDate.compare(Temporal.PlainDate.from(end), limit) > 0) {
    return { ok: false, message: "한 번에 1년까지 볼 수 있어요. 기간을 줄여 주세요." };
  }
  return { ok: true, range: { from: start, to: end } };
}

export function buildReport(range: ReportRange, rows: AttendanceRow[], members: MemberRow[]): ReportData {
  const current = new Map(members.map((m) => [m.accountId, m]));
  const meetups = groupMeetups(rows);

  const months: ReportMonth[] = [];
  const lastMonth = Temporal.PlainDate.from(range.to).toPlainYearMonth();
  for (
    let ym = Temporal.PlainDate.from(range.from).toPlainYearMonth();
    Temporal.PlainYearMonth.compare(ym, lastMonth) <= 0;
    ym = ym.add({ months: 1 })
  ) {
    const month = ym.toString();
    const inMonth = rows.filter((r) => r.date.startsWith(month));
    months.push({
      month,
      checkins: inMonth.length,
      participants: new Set(inMonth.map((r) => r.accountId)).size,
      meetups: meetups.filter((m) => m.date.startsWith(month)).length,
    });
  }

  const byMember = new Map<string, ReportMember>();
  for (const r of rows) {
    const m = current.get(r.accountId);
    const entry: ReportMember = byMember.get(r.accountId) ?? {
      accountId: r.accountId,
      name: m?.name || r.name,
      birthYear: m?.birthYear || r.birthYear,
      count: 0,
      founded: 0,
      lastDate: r.date,
      byMonth: {},
    };
    const month = r.date.slice(0, 7);
    entry.count += 1;
    if (r.founder) entry.founded += 1;
    if (r.date > entry.lastDate) entry.lastDate = r.date;
    entry.byMonth[month] = (entry.byMonth[month] ?? 0) + 1;
    byMember.set(r.accountId, entry);
  }

  const headcount = meetups.reduce((sum, m) => sum + m.headcount, 0);
  return {
    range,
    totals: {
      checkins: rows.length,
      participants: byMember.size,
      meetups: meetups.length,
      avgHeadcount: meetups.length === 0 ? 0 : Math.round((headcount / meetups.length) * 10) / 10,
    },
    months,
    members: Array.from(byMember.values()).sort(
      (a, b) => b.count - a.count || b.founded - a.founded || a.name.localeCompare(b.name, "ko"),
    ),
    meetups,
    rows,
  };
}
