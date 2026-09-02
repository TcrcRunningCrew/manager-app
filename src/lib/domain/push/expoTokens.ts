import { Temporal } from "temporal-polyfill";
import { supabaseServer } from "@/lib/supabase/server";

export type ExpoPushTokenRow = {
  account_id: string;
  token: string;
};

export type ExpoPlatform = "ios" | "android";

const TABLE = "expo_push_tokens";

let missingTableWarned = false;

/**
 * `tcrc.expo_push_tokens` 테이블이 아직 없을 때(수동 마이그레이션 전) 나오는 에러인지 판별.
 * - Postgres: 42P01 (undefined_table) / "... does not exist"
 * - PostgREST: PGRST205 / "Could not find the table ... in the schema cache"
 */
function isMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { code?: string; message?: string };
  if (e.code === "42P01" || e.code === "PGRST205") return true;
  const message = e.message ?? "";
  // "does not exist" 만으로 판단하면 컬럼 누락 등 다른 스키마 오류까지 삼켜버리므로
  // 반드시 테이블명이 함께 언급된 경우만 "테이블 없음"으로 취급한다.
  return (
    message.includes(TABLE) &&
    (message.includes("does not exist") || message.includes("schema cache"))
  );
}

function warnMissingTableOnce(): void {
  if (missingTableWarned) return;
  missingTableWarned = true;
  console.warn(
    `[push] tcrc.${TABLE} 테이블이 없습니다 — Expo 푸시 토큰 기능은 비활성 상태로 동작합니다.`,
  );
}

/** 읽기 계열 공통 처리: 테이블 없음은 1회만 warn, 그 외 에러는 error 로그 후 폴백. */
function handleReadError(scope: string, error: unknown): void {
  if (isMissingTableError(error)) {
    warnMissingTableOnce();
    return;
  }
  console.error(`[push] ${scope} error:`, error);
}

/** 쓰기 계열 공통 처리: 테이블 없음이면 no-op, 그 외에는 throw. */
function handleWriteError(error: unknown): void {
  if (isMissingTableError(error)) {
    warnMissingTableOnce();
    return;
  }
  throw error;
}

/** Expo 푸시 토큰 등록/재바인딩 (토큰이 PK 이므로 다른 계정으로 재바인딩된다). */
export async function upsertExpoToken(
  accountId: string,
  token: string,
  platform: ExpoPlatform,
): Promise<void> {
  const { error } = await supabaseServer.from(TABLE).upsert(
    {
      token,
      account_id: accountId,
      platform,
      updated_at: Temporal.Now.instant().toString(),
    },
    { onConflict: "token" },
  );

  if (error) handleWriteError(error);
}

/** 특정 토큰 삭제. */
export async function deleteExpoToken(token: string, accountId?: string): Promise<void> {
  let query = supabaseServer.from(TABLE).delete().eq("token", token);
  // 호출자 계정으로 범위 제한 (다른 기기의 토큰을 임의로 해제하지 못하도록)
  if (accountId) query = query.eq("account_id", accountId);
  const { error } = await query;
  if (error) handleWriteError(error);
}

/** 계정의 모든 토큰 삭제 (로그아웃 등). */
export async function deleteExpoTokensByAccount(accountId: string): Promise<void> {
  const { error } = await supabaseServer.from(TABLE).delete().eq("account_id", accountId);
  if (error) handleWriteError(error);
}

/** 운영진 계정들의 Expo 토큰 목록 (두 단계 쿼리, N+1 없음). */
export async function getAdminExpoTokens(): Promise<ExpoPushTokenRow[]> {
  const { data: adminUsers, error: userError } = await supabaseServer
    .from("user")
    .select("accountId")
    .eq("isAdmin", true);

  if (userError) {
    handleReadError("getAdminExpoTokens userError", userError);
    return [];
  }
  if (!adminUsers || adminUsers.length === 0) return [];

  const adminIds = adminUsers.map((u: any) => u.accountId);

  const { data, error } = await supabaseServer
    .from(TABLE)
    .select("account_id, token")
    .in("account_id", adminIds);

  if (error) {
    handleReadError("getAdminExpoTokens tokenError", error);
    return [];
  }

  return (data ?? []) as ExpoPushTokenRow[];
}

/** 특정 계정에 등록된 토큰이 1개 이상인지. */
export async function hasExpoToken(accountId: string): Promise<boolean> {
  const { data, error } = await supabaseServer
    .from(TABLE)
    .select("token")
    .eq("account_id", accountId)
    .limit(1);

  if (error) {
    handleReadError("hasExpoToken", error);
    return false;
  }
  return (data?.length ?? 0) > 0;
}
