import { supabaseServer } from "@/lib/supabase/server";

export type PushSubscriptionRow = {
  account_id: string;
  subscription: object;
};

// 운영진의 푸시 구독 목록 조회 (두 단계 쿼리)
export async function getAdminSubscriptions(): Promise<PushSubscriptionRow[]> {
  // Step 1: isAdmin=true 유저의 accountId 목록 조회
  const { data: adminUsers, error: userError } = await supabaseServer
    .from("user")
    .select("accountId")
    .eq("isAdmin", true);

  if (userError) {
    console.error("[push] getAdminSubscriptions userError:", userError);
    return [];
  }

  if (!adminUsers || adminUsers.length === 0) return [];

  const adminIds = adminUsers.map((u: any) => u.accountId);

  // Step 2: 해당 유저들의 구독 조회
  const { data: subs, error: subError } = await supabaseServer
    .from("push_subscriptions")
    .select("account_id, subscription")
    .in("account_id", adminIds);

  if (subError) {
    console.error("[push] getAdminSubscriptions subError:", subError);
    return [];
  }

  return (subs ?? []) as PushSubscriptionRow[];
}

// 구독 저장 (upsert)
export async function upsertPushSubscription(
  accountId: string,
  subscription: object
): Promise<void> {
  const { error } = await supabaseServer
    .from("push_subscriptions")
    .upsert(
      { account_id: accountId, subscription },
      { onConflict: "account_id" }
    );

  if (error) throw error;
}

/**
 * 구독 삭제. endpoint 를 넘기면 그 기기의 구독일 때만 지운다.
 * 계정당 구독은 하나라, 예전 기기에서 끄더라도 지금 받는 기기의 구독이 사라지지 않게 한다.
 */
export async function deletePushSubscription(accountId: string, endpoint?: string): Promise<void> {
  let query = supabaseServer.from("push_subscriptions").delete().eq("account_id", accountId);
  if (endpoint) query = query.eq("subscription->>endpoint", endpoint);
  const { error } = await query;
  if (error) throw error;
}

/** 계정에 저장된 구독. 없으면 null */
export async function getPushSubscription(accountId: string): Promise<PushSubscriptionRow | null> {
  const { data, error } = await supabaseServer
    .from("push_subscriptions")
    .select("account_id, subscription")
    .eq("account_id", accountId)
    .limit(1);

  if (error) throw error;
  return (data?.[0] as PushSubscriptionRow | undefined) ?? null;
}
