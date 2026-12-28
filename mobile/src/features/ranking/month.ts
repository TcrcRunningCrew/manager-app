/**
 * Lightweight KST-aware year/month helpers for the Ranking tab.
 * Ported (without the `temporal-polyfill` dependency, which isn't installed
 * in the mobile app) from `src/lib/time/index.ts` in the web app.
 */

export type YearMonth = { year: number; month: number }; // month: 1-12

/** KST has a fixed UTC+9 offset (no DST), so this is exact regardless of device timezone. */
export function currentYearMonthKST(): YearMonth {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return { year: kst.getUTCFullYear(), month: kst.getUTCMonth() + 1 };
}

function toIndex(ym: YearMonth): number {
  return ym.year * 12 + (ym.month - 1);
}

function fromIndex(index: number): YearMonth {
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function addMonths(ym: YearMonth, delta: number): YearMonth {
  return fromIndex(toIndex(ym) + delta);
}

export function isBeforeOrEqual(a: YearMonth, b: YearMonth): boolean {
  return toIndex(a) <= toIndex(b);
}

export function formatYM(ym: YearMonth): string {
  return `${ym.year}-${String(ym.month).padStart(2, "0")}`;
}
