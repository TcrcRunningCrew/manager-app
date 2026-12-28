import { describe, it, expect } from "vitest";
import { Temporal } from "temporal-polyfill";
import type { AttendanceRow, MemberRow } from "@/lib/domain/admin/attendance";
import { buildDashboard, groupMeetups, resolvePeriod } from "@/lib/domain/admin/dashboard";
import { buildReport, resolveReportRange } from "@/lib/domain/admin/report";

const day = (s: string) => Temporal.PlainDate.from(s);
let seq = 0;
const row = (accountId: string, date: string, extra: Partial<AttendanceRow> = {}): AttendanceRow => ({
  id: String(++seq), accountId, name: accountId, birthYear: "90", date, time: "20:00", activity: "1", location: "1", founder: false, ...extra,
});
const member = (accountId: string, extra: Partial<MemberRow> = {}): MemberRow => ({
  accountId, name: accountId, birthYear: "90", active: true, joinedOn: "2025-01-01", ...extra,
});

describe("resolvePeriod", () => {
  it("이번 달은 오늘까지, 지난달도 같은 날짜까지만 비교한다", () => {
    const p = resolvePeriod(null, day("2026-12-28"));
    expect(p).toMatchObject({
      month: "2026-12", start: "2026-12-01", end: "2026-12-28",
      compareStart: "2026-11-01", compareEnd: "2026-11-28", nextMonth: null, daysLeft: 3,
    });
  });
  it("지난달이 더 짧으면 말일로 맞춘다", () => {
    expect(resolvePeriod(null, day("2026-03-31")).compareEnd).toBe("2026-02-28");
  });
  it("지난 달을 고르면 두 달 모두 전체를 비교한다", () => {
    expect(resolvePeriod("2026-02", day("2026-12-28"))).toMatchObject({
      end: "2026-02-28", compareEnd: "2026-01-31", nextMonth: "2026-03", daysLeft: 0,
    });
  });
  it("오지 않은 달은 이번 달로 돌린다", () => {
    expect(resolvePeriod("2027-05", day("2026-12-28")).month).toBe("2026-12");
  });
  it("90일 범위와 지난달 시작 가운데 더 이른 날부터 읽는다", () => {
    expect(resolvePeriod(null, day("2026-12-28")).fetchStart).toBe("2026-09-30");
  });
});

describe("groupMeetups", () => {
  it("같은 날 · 장소 · 운동을 한 모임으로 묶고 사람은 한 번만 센다", () => {
    const meetups = groupMeetups([
      row("a", "2026-12-01", { time: "19:55" }),
      row("b", "2026-12-01", { founder: true, time: "20:10" }),
      row("b", "2026-12-01"),
      row("a", "2026-12-01", { location: "2" }),
    ]);
    expect(meetups).toHaveLength(2);
    expect(meetups.find((m) => m.location === "1")).toMatchObject({ headcount: 2, host: "b", time: "20:10" });
  });
});

describe("buildDashboard", () => {
  const period = resolvePeriod(null, day("2026-12-20"));
  const many = (id: string, month: string, n: number) =>
    Array.from({ length: n }, (_, i) => row(id, `${month}-${String(i + 1).padStart(2, "0")}`));
  const rows = [
    ...many("up", "2026-11", 1), ...many("up", "2026-12", 5),
    ...many("down", "2026-11", 6), ...many("down", "2026-12", 1),
    ...many("same", "2026-11", 2), ...many("same", "2026-12", 2),
    ...many("stopped", "2026-11", 3),
    ...many("left", "2026-11", 2),
    row("late", "2026-11-29"),
    row("old", "2026-10-05"),
  ];
  const members = [
    member("up"), member("down"), member("same"), member("stopped"), member("late"), member("old"),
    member("left", { active: false }), member("new", { joinedOn: "2026-12-03" }),
  ];
  const d = buildDashboard(period, rows, members);

  it("요약 숫자를 지난달 같은 기간과 비교한다", () => {
    expect(d.members).toEqual({ active: 7, joined: 1 });
    expect(d.checkins).toEqual({ value: 8, previous: 14, changePct: -43 });
    expect(d.participants).toMatchObject({ value: 3, previous: 5 });
  });
  it("활동을 멈춘 회원은 줄어든 크루원에 넣지 않는다", () => {
    expect(d.change).toMatchObject({ up: 1, same: 1, down: 2 });
    expect(d.change.moversDown.map((m) => [m.accountId, m.from, m.to])).toEqual([["down", 6, 1], ["stopped", 3, 0]]);
  });
  it("참여 횟수 구간을 더하면 최근 활동한 사람 수와 같다", () => {
    const { often, sometimes, none, base } = d.frequency;
    expect({ often, sometimes, none, base }).toEqual({ often: 1, sometimes: 2, none: 3, base: 6 });
  });
  it("지난달 전체와 비교할 때는 같은 기간 뒤의 출석도 센다", () => {
    expect(d.pace).toMatchObject({ current: 8, lastMonthTotal: 15, pct: 53, remaining: 7 });
  });
  it("기록이 하나도 없어도 그려진다", () => {
    const empty = buildDashboard(period, [], []);
    expect(empty.checkins.changePct).toBeNull();
    expect(empty.pace).toMatchObject({ pct: null, avgHeadcount: 0 });
    expect(empty.week).toHaveLength(7);
    expect(empty.week[6]).toMatchObject({ date: "2026-12-20", weekday: "일", isLast: true });
  });
});

describe("resolveReportRange", () => {
  const today = day("2026-12-28");
  it("기본은 최근 3개월", () => {
    expect(resolveReportRange(null, null, today)).toEqual({ ok: true, range: { from: "2026-09-29", to: "2026-12-28" } });
  });
  it("딱 1년까지 허용하고 하루라도 넘으면 막는다", () => {
    expect(resolveReportRange("2025-12-28", "2026-12-28", today).ok).toBe(true);
    expect(resolveReportRange("2025-12-27", "2026-12-28", today).ok).toBe(false);
  });
  it.each([["2026-02-30", "2026-03-01"], ["2026-03-02", "2026-03-01"], ["2026-03-01", ""], ["x", "y"]])(
    "잘못된 기간을 막는다 %s ~ %s",
    (from, to) => expect(resolveReportRange(from, to, today).ok).toBe(false),
  );
});

describe("buildReport", () => {
  it("월을 빠짐없이 채우고 크루원별 합이 전체와 같다", () => {
    const rows = [row("a", "2026-01-31"), row("a", "2026-03-01", { founder: true }), row("b", "2026-03-01")];
    const r = buildReport({ from: "2026-01-31", to: "2026-03-01" }, rows, [member("a", { name: "새이름" })]);
    expect(r.months.map((m) => [m.month, m.checkins])).toEqual([["2026-01", 1], ["2026-02", 0], ["2026-03", 2]]);
    expect(r.members.reduce((n, m) => n + m.count, 0)).toBe(r.totals.checkins);
    expect(r.members[0]).toMatchObject({ name: "새이름", count: 2, founded: 1, lastDate: "2026-03-01" });
  });
});
