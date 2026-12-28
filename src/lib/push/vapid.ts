import webpush from "web-push";
import {
  deletePushSubscription,
  getAdminSubscriptions,
  getPushSubscription,
  type PushSubscriptionRow,
} from "@/lib/domain/push/subscriptions";
import { sendExpoPushToAdmins } from "@/lib/push/expo";

const publicKey = process.env.VAPID_PUBLIC_KEY ?? "";
const privateKey = process.env.VAPID_PRIVATE_KEY ?? "";
const subject = process.env.VAPID_SUBJECT ?? "mailto:admin@tcrc.com";
const isConfigured = Boolean(publicKey && privateKey);

if (isConfigured) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
};

export type PushSendResult = { sent: number; failed: number };

// 하루가 지난 출석 알림은 의미가 없으니 그 뒤에는 배달하지 않는다.
const SEND_OPTIONS: webpush.RequestOptions = { TTL: 24 * 60 * 60, urgency: "high" };

const endpointOf = (row: PushSubscriptionRow) =>
  (row.subscription as { endpoint?: string }).endpoint;

/** 앱을 지웠거나 권한을 끈 기기는 404/410 이 온다. 다시 살아나지 않으므로 지운다. */
const isGone = (error: unknown) => {
  const status = (error as { statusCode?: number } | null)?.statusCode;
  return status === 404 || status === 410;
};

async function sendWebPush(rows: PushSubscriptionRow[], payload: PushPayload): Promise<PushSendResult> {
  const body = JSON.stringify(payload);
  const results = await Promise.allSettled(
    rows.map((row) =>
      webpush.sendNotification(row.subscription as webpush.PushSubscription, body, SEND_OPTIONS),
    ),
  );

  const expired = rows.filter((_, i) => {
    const r = results[i];
    return r.status === "rejected" && isGone(r.reason);
  });
  await Promise.allSettled(expired.map((row) => deletePushSubscription(row.account_id, endpointOf(row))));

  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed > 0) {
    console.warn(`[push] ${failed}/${rows.length} push(es) failed, ${expired.length} expired removed`);
  }
  return { sent: rows.length - failed, failed };
}

/**
 * 웹 푸시(VAPID) 발송. VAPID 키 미설정이거나 구독이 없으면 웹 파트만 건너뛴다.
 */
async function sendWebPushToAdmins(payload: PushPayload): Promise<void> {
  if (!isConfigured) {
    console.warn("[push] VAPID keys not configured; skipping push");
    return;
  }
  const subscriptions = await getAdminSubscriptions();
  if (subscriptions.length === 0) return;
  await sendWebPush(subscriptions, payload);
}

/** 한 사람에게만 웹 푸시 발송 (테스트 알림). 몇 대에 닿았는지 그대로 돌려준다. */
export async function sendWebPushToAccount(accountId: string, payload: PushPayload): Promise<PushSendResult> {
  if (!isConfigured) return { sent: 0, failed: 0 };
  const row = await getPushSubscription(accountId);
  return row ? sendWebPush([row], payload) : { sent: 0, failed: 0 };
}

/**
 * 운영진 전체에게 푸시 발송 — 웹 푸시(VAPID) + 네이티브(Expo) 양쪽으로 fan-out.
 * 한쪽이 실패해도 다른 쪽 발송을 막지 않는다.
 */
export async function sendPushToAdmins(payload: PushPayload): Promise<void> {
  const results = await Promise.allSettled([
    sendWebPushToAdmins(payload),
    sendExpoPushToAdmins(payload),
  ]);

  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(`[push] ${i === 0 ? "web" : "expo"} 발송 실패:`, r.reason);
    }
  });
}
