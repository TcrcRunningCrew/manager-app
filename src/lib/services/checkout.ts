import { revalidateTag } from "next/cache";
import { findUserByAccountId } from "@/lib/domain/user/queries";
import { ALREADY_CHECKED_IN, ALLOWED_ACTIVATION, ALLOWED_LOCATION, locationLabel } from "@/lib/domain/meeting/constants";
import { insertMeeting } from "@/lib/domain/meeting/mutations";
import { sendDiscordNotification } from "@/lib/domain/discord/notifications";
import { runInBackground } from "@/lib/background";
import { sendPushToAdmins } from "@/lib/push/vapid";
import {
  getParticipationByDateRange,
  getFounderMeetingsByDateRange,
  findExistingMeeting,
  MEETING_CACHE_TAG,
} from "@/lib/domain/meeting/queries";
import {
  currentYearMonthKST,
  formatYM,
  monthRangeFromYM,
  kstNotificationFromDateTime,
} from "@/lib/time";

export type CheckoutRankingData = {
  monthlyCount: number;
  participationRank: number | null;
  participationTotal: number;
  founderRank: number | null;
  founderTotal: number;
};

export type CheckoutParams = {
  participationDate: string;
  participationTime: string;
  activation: string;
  location: string;
  isFounder: boolean | string;
};

export type CheckoutResult = {
  success: boolean;
  message: string;
  rankingData?: CheckoutRankingData;
};

function getCurrentMonthRange() {
  return monthRangeFromYM(formatYM(currentYearMonthKST()));
}

/**
 * 본인 출석체크. accountId / fallback 프로필은 호출자가 인증 후 넘긴다.
 */
export async function checkout(
  accountId: string,
  params: CheckoutParams,
  fallbackProfile?: { name?: string | null; email?: string | null; birthYear?: string | number | null },
): Promise<CheckoutResult> {
  try {
    const { participationDate, participationTime, activation, location } = params;
    const isFounder = params.isFounder === true || params.isFounder === "true";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(participationDate)) {
      return { success: false, message: "참여일을 다시 골라 주세요." };
    }
    if (!/^\d{2}:\d{2}$/.test(participationTime)) {
      return { success: false, message: "모임 개설 시간을 다시 골라 주세요." };
    }
    if (!ALLOWED_ACTIVATION.has(activation)) {
      return { success: false, message: "운동 종류를 다시 골라 주세요." };
    }
    if (!ALLOWED_LOCATION.has(location)) {
      return { success: false, message: "장소를 다시 골라 주세요." };
    }

    const userId = accountId;
    // 두 호출은 서로 의존성이 없으므로 병렬로 묶어 한 라운드트립을 줄임.
    const [data, alreadyChecked] = await Promise.all([
      findUserByAccountId(userId),
      findExistingMeeting({
        accountId: userId,
        meetingDate: participationDate,
        activation,
        location,
      }),
    ]);

    if (!data || data.length === 0) {
      return { success: false, message: "아직 가입 전이에요. 가입하면 출석할 수 있어요." };
    }

    const dbUser = data[0] as {
      name: string | null;
      email: string | null;
      birthYear: number | string | null;
    };
    const username = dbUser.name ?? fallbackProfile?.name ?? "";
    const userEmail = dbUser.email ?? fallbackProfile?.email ?? "";
    const userAge = String(dbUser.birthYear ?? fallbackProfile?.birthYear ?? "");

    if (alreadyChecked) {
      return { success: false, message: ALREADY_CHECKED_IN };
    }

    const result = await insertMeeting({
      accountId: userId,
      name: username,
      email: userEmail,
      birthYear: userAge,
      meeting_date: participationDate,
      meeting_time: participationTime,
      activation,
      location,
      founder: isFounder,
    });

    if (!result) {
      return { success: false, message: "출석체크 에러 운영진 문의" };
    }

    // 캐시된 랭킹 쿼리(domain/meeting/queries.ts)를 무효화해 다음 진입 시 최신 데이터로 갱신.
    revalidateTag(MEETING_CACHE_TAG);

    // Discord 알림과 운영진 푸시는 실패해도 출석에는 영향이 없다. 응답을 먼저 보내고 이어서 처리한다.
    runInBackground("checkout/discord", () =>
      sendDiscordNotification(
        `출석/${participationDate}/${username}/${userAge}/${userEmail}/activation: ${activation}/location:${location}/founder: ${isFounder}`,
      ),
    );
    runInBackground("checkout/push", () => {
      const { month, day, hour, minute } = kstNotificationFromDateTime(participationDate, participationTime);
      return sendPushToAdmins({
        title: `${username}님이 출석했어요`,
        body: `${month}월 ${day}일 ${hour}:${minute} · ${locationLabel(location)}`,
        url: `/admin/activity?from=${participationDate}&to=${participationDate}`,
      });
    });

    let rankingData: CheckoutRankingData = {
      monthlyCount: 0,
      participationRank: null,
      participationTotal: 0,
      founderRank: null,
      founderTotal: 0,
    };

    try {
      const { startDay, endDay } = getCurrentMonthRange();
      const [partMeetings, founderMeetings] = await Promise.all([
        getParticipationByDateRange(startDay, endDay),
        getFounderMeetingsByDateRange(startDay, endDay),
      ]);

      const userKey = `${username}-${userAge}`;

      const partMap: Record<string, number> = {};
      for (const m of partMeetings) {
        const k = `${m.name}-${m.birthYear}`;
        partMap[k] = (partMap[k] || 0) + 1;
      }
      const partRanked = Object.entries(partMap).sort(([, a], [, b]) => b - a);
      const monthlyCount = partMap[userKey] || 0;
      const partRankIdx = partRanked.findIndex(([k]) => k === userKey);
      const participationRank = partRankIdx >= 0 ? partRankIdx + 1 : null;
      const participationTotal = partRanked.length;

      const founderMap: Record<string, number> = {};
      for (const m of founderMeetings) {
        const k = `${m.name}-${m.birthYear}`;
        founderMap[k] = (founderMap[k] || 0) + 1;
      }
      const founderRanked = Object.entries(founderMap).sort(([, a], [, b]) => b - a);
      const founderRankIdx = founderRanked.findIndex(([k]) => k === userKey);
      const founderRank = founderRankIdx >= 0 ? founderRankIdx + 1 : null;
      const founderTotal = founderRanked.length;

      rankingData = {
        monthlyCount,
        participationRank,
        participationTotal,
        founderRank,
        founderTotal,
      };
    } catch (e) {
      console.error("[checkout] ranking calc failed:", e);
    }

    return { success: true, message: "출석 완료", rankingData };
  } catch (e) {
    console.error("[checkout] unexpected error:", e);
    return { success: false, message: "출석을 저장하지 못했어요. 잠깐 뒤에 다시 해 주세요." };
  }
}
