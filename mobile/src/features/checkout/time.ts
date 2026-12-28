/**
 * Small KST (Asia/Seoul) date/time helpers for the checkout form.
 * Mirrors the subset of src/lib/time/index.ts the web checkout form needs,
 * reimplemented without the `temporal-polyfill` dependency.
 */

const KST_TIME_ZONE = "Asia/Seoul";

function kstParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: KST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour") === "24" ? "00" : get("hour"),
    minute: get("minute"),
  };
}

/** Today's date in KST, formatted as YYYY-MM-DD. */
export function todayYMDInKST(date: Date = new Date()): string {
  const { year, month, day } = kstParts(date);
  return `${year}-${month}-${day}`;
}

/** Current wall-clock time in KST, formatted as HH:mm. */
export function currentTimeKST(date: Date = new Date()): string {
  const { hour, minute } = kstParts(date);
  return `${hour}:${minute}`;
}
