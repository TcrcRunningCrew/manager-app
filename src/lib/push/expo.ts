import { Expo, type ExpoPushMessage, type ExpoPushTicket } from "expo-server-sdk";
import { deleteExpoToken, getAdminExpoTokens } from "@/lib/domain/push/expoTokens";
import type { PushPayload } from "@/lib/push/vapid";

// accessToken 은 선택 사항(Expo 계정에서 push security 를 켠 경우에만 필요).
const expo = new Expo(
  process.env.EXPO_ACCESS_TOKEN ? { accessToken: process.env.EXPO_ACCESS_TOKEN } : undefined,
);

/** Expo 가 보고한 무효 토큰 삭제. 실패해도 전체 발송을 막지 않는다. */
async function removeInvalidTokens(tokens: string[]): Promise<void> {
  if (tokens.length === 0) return;
  await Promise.allSettled(tokens.map((token) => deleteExpoToken(token)));
  console.warn(`[push/expo] ${tokens.length}개의 무효 토큰(DeviceNotRegistered)을 삭제했습니다.`);
}

/**
 * 운영진의 Expo 푸시 토큰 전체로 알림 발송.
 * 토큰 테이블이 없거나 토큰이 없으면 조용히 no-op.
 */
export async function sendExpoPushToAdmins(payload: PushPayload): Promise<void> {
  const rows = await getAdminExpoTokens();
  const tokens = Array.from(
    new Set(rows.map((r) => r.token).filter((t) => Expo.isExpoPushToken(t))),
  );
  if (tokens.length === 0) return;

  const messages: ExpoPushMessage[] = tokens.map((to) => ({
    to,
    title: payload.title,
    body: payload.body,
    sound: "default",
    data: { url: payload.url },
  }));

  const chunks = expo.chunkPushNotifications(messages);
  const invalidTokens: string[] = [];
  let failedCount = 0;

  // 청크 단위로 순회하되, 티켓은 메시지와 같은 순서로 돌아오므로 index 로 토큰을 대응시킨다.
  let offset = 0;
  for (const chunk of chunks) {
    const chunkTokens = tokens.slice(offset, offset + chunk.length);
    offset += chunk.length;

    let tickets: ExpoPushTicket[];
    try {
      tickets = await expo.sendPushNotificationsAsync(chunk);
    } catch (e) {
      failedCount += chunk.length;
      console.error("[push/expo] sendPushNotificationsAsync 실패:", e);
      continue;
    }

    tickets.forEach((ticket, i) => {
      if (ticket.status !== "error") return;
      failedCount += 1;
      const token = ticket.details?.expoPushToken ?? chunkTokens[i];
      if (ticket.details?.error === "DeviceNotRegistered" && token) {
        invalidTokens.push(token);
      } else {
        console.warn("[push/expo] 티켓 에러:", ticket.message, ticket.details?.error);
      }
    });
  }

  await removeInvalidTokens(Array.from(new Set(invalidTokens)));

  if (failedCount > 0) {
    console.warn(`[push/expo] ${failedCount}/${tokens.length} 건 발송 실패`);
  }
}
