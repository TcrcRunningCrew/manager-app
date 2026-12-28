import { describe, it, expect, vi, beforeEach } from "vitest";

const range = vi.fn();
vi.mock("@/lib/supabase/server", () => {
  const query: Record<string, unknown> = {};
  for (const m of ["select", "gte", "lte", "order"]) query[m] = () => query;
  query.range = (from: number, to: number) => range(from, to);
  return { supabaseServer: { from: () => query } };
});

import { getAttendanceBetween } from "@/lib/domain/admin/attendance";

const raw = (i: number) => ({
  _id: `id-${i}`, accountId: "a", name: "가", birthYear: 90, meeting_date: "2026-01-01",
  meeting_time: "", activation: 1, location: 8, founder: null,
});

beforeEach(() => range.mockReset());

describe("getAttendanceBetween", () => {
  it("1,000행이 넘으면 끝까지 나눠 읽는다", async () => {
    range.mockImplementation(async (from: number, to: number) => ({
      data: Array.from({ length: Math.min(to, 2299) - from + 1 }, (_, i) => raw(from + i)),
      error: null,
    }));
    expect(await getAttendanceBetween("2026-01-01", "2026-12-31")).toHaveLength(2300);
    expect(range.mock.calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
  });
  it("DB 숫자 코드를 문자열로 맞춘다", async () => {
    range.mockResolvedValue({ data: [raw(1)], error: null });
    const [r] = await getAttendanceBetween("2026-01-01", "2026-01-02");
    expect(r).toMatchObject({ activity: "1", location: "8", birthYear: "90", founder: false, time: null });
  });
  it("중간에 실패하면 일부만 돌려주지 않고 던진다", async () => {
    range.mockResolvedValue({ data: null, error: new Error("down") });
    await expect(getAttendanceBetween("2026-01-01", "2026-01-02")).rejects.toThrow("down");
  });
});
