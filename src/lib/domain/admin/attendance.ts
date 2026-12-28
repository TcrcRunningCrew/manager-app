import { supabaseServer } from "@/lib/supabase/server";
import { instantToKstDate } from "@/lib/time";

export type AttendanceRow = {
  id: string;
  accountId: string;
  name: string;
  birthYear: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:mm
  activity: string;
  location: string;
  founder: boolean;
};

export type MemberRow = {
  accountId: string;
  name: string;
  birthYear: string;
  active: boolean;
  joinedOn: string; // YYYY-MM-DD (KST)
};

// PostgREST 는 한 번에 최대 1,000행만 돌려준다. 1년 치 출석은 그 언저리라
// 끝까지 나눠 읽지 않으면 오류 없이 뒤가 잘린다.
const PAGE_SIZE = 1000;

type PageResult = { data: unknown[] | null; error: unknown };

async function readAll<T>(readPage: (from: number, to: number) => PromiseLike<PageResult>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await readPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = (data ?? []) as T[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

type RawMeeting = {
  _id: string;
  accountId: string | null;
  name: string | null;
  birthYear: string | number | null;
  meeting_date: string;
  meeting_time: string | null;
  activation: string | number | null;
  location: string | number | null;
  founder: boolean | null;
};

/** 기간(양 끝 포함) 안의 출석 기록 전체. 날짜 오름차순. */
export async function getAttendanceBetween(startDay: string, endDay: string): Promise<AttendanceRow[]> {
  const rows = await readAll<RawMeeting>((from, to) =>
    supabaseServer
      .from("meeting")
      .select("_id, accountId, name, birthYear, meeting_date, meeting_time, activation, location, founder")
      .gte("meeting_date", startDay)
      .lte("meeting_date", endDay)
      .order("meeting_date", { ascending: true })
      .order("_id", { ascending: true })
      .range(from, to),
  );

  return rows.map((r) => ({
    id: String(r._id),
    accountId: r.accountId ?? `${r.name ?? ""}-${r.birthYear ?? ""}`,
    name: r.name ?? "",
    birthYear: String(r.birthYear ?? ""),
    date: r.meeting_date,
    time: r.meeting_time || null,
    activity: String(r.activation ?? ""),
    location: String(r.location ?? ""),
    founder: r.founder === true,
  }));
}

type RawMember = {
  accountId: string;
  name: string | null;
  birthYear: string | number | null;
  activation: boolean | null;
  created_at: string;
};

export async function getMembers(): Promise<MemberRow[]> {
  const rows = await readAll<RawMember>((from, to) =>
    supabaseServer
      .from("user")
      .select("accountId, name, birthYear, activation, created_at")
      .order("accountId", { ascending: true })
      .range(from, to),
  );

  return rows.map((r) => ({
    accountId: r.accountId,
    name: r.name ?? "",
    birthYear: String(r.birthYear ?? ""),
    active: r.activation === true,
    joinedOn: instantToKstDate(r.created_at),
  }));
}
