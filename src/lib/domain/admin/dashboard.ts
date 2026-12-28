import { Temporal } from "temporal-polyfill";
import { weekdayKo } from "@/lib/time";
import type { AttendanceRow, MemberRow } from "./attendance";

export type Metric = {
  value: number;
  /** 지난달 같은 기간 값 */
  previous: number;
  /** 증감률(%). 지난달 값이 0이면 비율을 낼 수 없어 null */
  changePct: number | null;
};

export type Person = { accountId: string; name: string; birthYear: string };
export type Mover = Person & { from: number; to: number };
export type TopMember = Person & { count: number; founded: number };

export type Meetup = {
  key: string;
  date: string;
  time: string | null;
  activity: string;
  location: string;
  headcount: number;
  host: string | null;
};

export type DashboardPeriod = {
  month: string;
  isCurrent: boolean;
  start: string;
  end: string;
  compareStart: string;
  compareEnd: string;
  previousMonth: string;
  nextMonth: string | null;
  /** 이번 달이 끝날 때까지 남은 날. 지난 달이면 0 */
  daysLeft: number;
  /** 화면을 그리는 데 필요한 출석 기록 범위 */
  fetchStart: string;
  fetchEnd: string;
  recentStart: string;
};

export type DashboardData = {
  period: DashboardPeriod;
  members: { active: number; joined: number };
  participants: Metric;
  checkins: Metric;
  meetups: Metric;
  change: { up: number; same: number; down: number; moversDown: Mover[]; moversUp: Mover[] };
  frequency: { often: number; sometimes: number; none: number; base: number };
  pace: { current: number; lastMonthTotal: number; pct: number | null; remaining: number; avgHeadcount: number };
  top: TopMember[];
  week: { date: string; day: number; weekday: string; isLast: boolean; meetups: number }[];
  recentMeetups: Meetup[];
};

/** 이만큼의 날 안에 한 번이라도 나온 사람을 "최근 활동한 크루원"으로 본다. */
export const RECENT_DAYS = 90;
export const OFTEN_THRESHOLD = 4;

/**
 * 조회할 달의 기간과 비교 기간을 정한다.
 * 이번 달이면 오늘까지만 세고, 지난달도 같은 날짜까지만 비교한다(짧은 달은 말일로 맞춘다).
 */
export function resolvePeriod(requestedMonth: string | null, today: Temporal.PlainDate): DashboardPeriod {
  const thisMonth = today.toPlainYearMonth();
  let ym = requestedMonth ? Temporal.PlainYearMonth.from(requestedMonth) : thisMonth;
  if (Temporal.PlainYearMonth.compare(ym, thisMonth) > 0) ym = thisMonth;

  const isCurrent = ym.equals(thisMonth);
  const prev = ym.subtract({ months: 1 });
  const start = ym.toPlainDate({ day: 1 });
  const monthEnd = ym.toPlainDate({ day: ym.daysInMonth });
  const end = isCurrent ? today : monthEnd;
  const compareStart = prev.toPlainDate({ day: 1 });
  const prevMonthEnd = prev.toPlainDate({ day: prev.daysInMonth });
  const compareEnd = isCurrent
    ? prev.toPlainDate({ day: Math.min(end.day, prev.daysInMonth) })
    : prevMonthEnd;
  const recentStart = end.subtract({ days: RECENT_DAYS - 1 });
  const fetchStart = Temporal.PlainDate.compare(recentStart, compareStart) < 0 ? recentStart : compareStart;

  return {
    month: ym.toString(),
    isCurrent,
    start: start.toString(),
    end: end.toString(),
    compareStart: compareStart.toString(),
    compareEnd: compareEnd.toString(),
    previousMonth: prev.toString(),
    nextMonth: isCurrent ? null : ym.add({ months: 1 }).toString(),
    daysLeft: monthEnd.day - end.day,
    fetchStart: fetchStart.toString(),
    fetchEnd: end.toString(),
    recentStart: recentStart.toString(),
  };
}

const within = (rows: AttendanceRow[], start: string, end: string) =>
  rows.filter((r) => r.date >= start && r.date <= end);

function countBy(rows: AttendanceRow[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.accountId, (counts.get(r.accountId) ?? 0) + 1);
  return counts;
}

/**
 * 모임 테이블이 따로 없어, 같은 날 · 같은 장소 · 같은 운동의 출석을 모임 하나로 묶는다.
 * 시간은 사람마다 다르게 적기도 해서 묶는 기준에서 뺀다. 최신순.
 */
export function groupMeetups(rows: AttendanceRow[]): Meetup[] {
  const groups = new Map<string, AttendanceRow[]>();
  for (const r of rows) {
    const key = `${r.date}|${r.location}|${r.activity}`;
    const group = groups.get(key);
    if (group) group.push(r);
    else groups.set(key, [r]);
  }

  return Array.from(groups, ([key, group]) => {
    const host = group.find((r) => r.founder);
    const times = group.flatMap((r) => (r.time ? [r.time] : [])).sort();
    return {
      key,
      date: group[0].date,
      time: host?.time ?? times[0] ?? null,
      activity: group[0].activity,
      location: group[0].location,
      headcount: new Set(group.map((r) => r.accountId)).size,
      host: host?.name ?? null,
    };
  }).sort((a, b) => b.date.localeCompare(a.date) || (b.time ?? "").localeCompare(a.time ?? ""));
}

function metric(value: number, previous: number): Metric {
  return {
    value,
    previous,
    changePct: previous === 0 ? null : Math.round(((value - previous) / previous) * 100),
  };
}

export function buildDashboard(
  period: DashboardPeriod,
  rows: AttendanceRow[],
  members: MemberRow[],
): DashboardData {
  const current = within(rows, period.start, period.end);
  const previous = within(rows, period.compareStart, period.compareEnd);
  const lastMonthAll = rows.filter((r) => r.date.startsWith(period.previousMonth));

  // 회원 정보가 바뀌었을 수 있으니 지금 이름을 우선한다.
  const people = new Map<string, Person>();
  for (const r of rows) people.set(r.accountId, { accountId: r.accountId, name: r.name, birthYear: r.birthYear });
  for (const m of members) people.set(m.accountId, { accountId: m.accountId, name: m.name, birthYear: m.birthYear });
  const inactive = new Set(members.filter((m) => !m.active).map((m) => m.accountId));

  const currentCounts = countBy(current);
  const previousCounts = countBy(previous);

  // 활동을 멈춘 회원은 이번 달에 나왔을 때만 센다.
  const counted = (id: string) => currentCounts.has(id) || !inactive.has(id);

  const movers: Mover[] = Array.from(new Set([...Array.from(currentCounts.keys()), ...Array.from(previousCounts.keys())]))
    .filter(counted)
    .map((id) => ({ ...people.get(id)!, from: previousCounts.get(id) ?? 0, to: currentCounts.get(id) ?? 0 }));
  const byChange = (a: Mover, b: Mover) =>
    Math.abs(b.to - b.from) - Math.abs(a.to - a.from) || a.name.localeCompare(b.name, "ko");
  const down = movers.filter((m) => m.to < m.from).sort(byChange);
  const up = movers.filter((m) => m.to > m.from).sort(byChange);

  const recentIds = new Set(
    within(rows, period.recentStart, period.end).map((r) => r.accountId).filter(counted),
  );
  const counts = Array.from(currentCounts.values());
  const often = counts.filter((c) => c >= OFTEN_THRESHOLD).length;

  const currentMeetups = groupMeetups(current);
  const founded = countBy(current.filter((r) => r.founder));

  const end = Temporal.PlainDate.from(period.end);
  const meetupsByDate = new Map<string, number>();
  for (const m of groupMeetups(rows)) meetupsByDate.set(m.date, (meetupsByDate.get(m.date) ?? 0) + 1);

  return {
    period,
    members: {
      active: members.filter((m) => m.active).length,
      joined: members.filter((m) => m.joinedOn >= period.start && m.joinedOn <= period.end).length,
    },
    participants: metric(currentCounts.size, previousCounts.size),
    checkins: metric(current.length, previous.length),
    meetups: metric(currentMeetups.length, groupMeetups(previous).length),
    change: {
      up: up.length,
      same: movers.length - up.length - down.length,
      down: down.length,
      moversDown: down.slice(0, 4),
      moversUp: up.slice(0, 4),
    },
    frequency: {
      often,
      sometimes: counts.length - often,
      none: Array.from(recentIds).filter((id) => !currentCounts.has(id)).length,
      base: recentIds.size,
    },
    pace: {
      current: current.length,
      lastMonthTotal: lastMonthAll.length,
      pct: lastMonthAll.length === 0 ? null : Math.round((current.length / lastMonthAll.length) * 100),
      remaining: Math.max(lastMonthAll.length - current.length, 0),
      avgHeadcount:
        currentMeetups.length === 0
          ? 0
          : Math.round((currentMeetups.reduce((sum, m) => sum + m.headcount, 0) / currentMeetups.length) * 10) / 10,
    },
    top: Array.from(currentCounts, ([id, count]) => ({ ...people.get(id)!, count, founded: founded.get(id) ?? 0 }))
      .sort((a, b) => b.count - a.count || b.founded - a.founded || a.name.localeCompare(b.name, "ko"))
      .slice(0, 5),
    week: Array.from({ length: 7 }, (_, i) => {
      const d = end.subtract({ days: 6 - i });
      const date = d.toString();
      return { date, day: d.day, weekday: weekdayKo(d), isLast: i === 6, meetups: meetupsByDate.get(date) ?? 0 };
    }),
    recentMeetups: currentMeetups.slice(0, 4),
  };
}
