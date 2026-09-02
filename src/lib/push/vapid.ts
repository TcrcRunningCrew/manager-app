import webpush from "web-push";
import { getAdminSubscriptions } from "@/lib/domain/push/subscriptions";
import { sendExpoPushToAdmins } from "@/lib/push/expo";

const publicKey = process.env.VAPID_PUBLIC_KEY ?? "";
const privateKey = process.env.VAPID_PRIVATE_KEY ?? "";
const subject = process.env.VAPID_SUBJECT ?? "mailto:admin@tcrc.com";

if (publicKey && privateKey) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
};

/**
 * 웹 푸시(VAPID) 발송. VAPID 키 미설정이거나 구독이 없으면 웹 파트만 건너뛴다.
 */
async function sendWebPushToAdmins(payload: PushPayload): Promise<void> {
  if (!publicKey || !privateKey) {
    console.warn("[push] VAPID keys not configured; skipping push");
    return;
  }

  const subscriptions = await getAdminSubscriptions();
  if (subscriptions.length === 0) return;

  const results = await Promise.allSettled(
    subscriptions.map((sub) =>
      webpush.sendNotification(
        sub.subscription as webpush.PushSubscription,
        JSON.stringify(payload)
      )
    )
  );

  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length > 0) {
    console.warn(`[push] ${failed.length}/${subscriptions.length} push(es) failed`);
  }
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
