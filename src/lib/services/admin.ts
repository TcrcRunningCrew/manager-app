import { revalidatePath, revalidateTag } from "next/cache";
import {
  updateMeeting,
  deleteMeeting,
  insertMeeting,
  type MeetingUpdate,
} from "@/lib/domain/meeting/mutations";
import { findExistingMeeting, MEETING_CACHE_TAG } from "@/lib/domain/meeting/queries";
import {
  getCheckoutsPage,
  type CheckoutFilter,
  type RecentCheckout,
} from "@/lib/domain/admin/queries";
import { setUserAdminStatus, setUserActivation } from "@/lib/domain/admin/mutations";
import { findUserByAccountId } from "@/lib/domain/user/queries";
import { sendDiscordNotification } from "@/lib/domain/discord/notifications";
import { sendPushToAdmins } from "@/lib/push/vapid";
import { kstNotificationFromDateTime } from "@/lib/time";
import { ALLOWED_ACTIVATION, ALLOWED_LOCATION, LOCATION_MAP } from "@/lib/services/checkout";

export type AdminResult = { ok: true } | { ok: false; message: string };

export async function updateMeetingEntry(
  id: string | number,
  changes: MeetingUpdate,
): Promise<AdminResult> {
  try {
    if (changes.meeting_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(changes.meeting_date)) {
      return { ok: false, message: "참여일 형식이 올바르지 않습니다." };
    }
    if (
      changes.meeting_time !== undefined &&
      changes.meeting_time !== null &&
      !/^\d{2}:\d{2}$/.test(changes.meeting_time)
    ) {
      return { ok: false, message: "모임 개설 시간 형식이 올바르지 않습니다." };
    }
    if (changes.activation !== undefined && !ALLOWED_ACTIVATION.has(changes.activation)) {
      return { ok: false, message: "운동 종류가 올바르지 않습니다." };
    }
    if (changes.location !== undefined && !ALLOWED_LOCATION.has(changes.location)) {
      return { ok: false, message: "장소가 올바르지 않습니다." };
    }

    await updateMeeting(id, changes);
    revalidateTag(MEETING_CACHE_TAG);
    revalidatePath("/admin/activity");
    return { ok: true };
  } catch (e) {
    console.error("[admin/activity] updateMeeting failed", e);
    return { ok: false, message: "수정 중 오류가 발생했습니다." };
  }
}

export async function deleteMeetingEntry(id: string | number): Promise<AdminResult> {
  try {
    await deleteMeeting(id);
    revalidateTag(MEETING_CACHE_TAG);
    revalidatePath("/admin/activity");
    return { ok: true };
  } catch (e) {
    console.error("[admin/activity] deleteMeeting failed", e);
    return { ok: false, message: "삭제 중 오류가 발생했습니다." };
  }
}

export async function fetchMoreCheckouts(params: {
  filter: CheckoutFilter;
  offset: number;
  limit: number;
}): Promise<{ ok: true; items: RecentCheckout[]; hasMore: boolean } | { ok: false; message: string }> {
  try {
    const safeLimit = Math.min(Math.max(params.limit, 1), 100);
    const safeOffset = Math.max(params.offset, 0);
    const { items, hasMore } = await getCheckoutsPage({
      filter: params.filter,
      limit: safeLimit,
      offset: safeOffset,
    });
    return { ok: true, items, hasMore };
  } catch (e) {
    console.error("[admin/activity] fetchMore failed", e);
    return { ok: false, message: "추가 데이터를 불러오지 못했습니다." };
  }
}

export async function toggleAdmin(accountId: string, isAdmin: boolean): Promise<{ ok: true }> {
  await setUserAdminStatus(accountId, isAdmin);
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function toggleActivation(accountId: string, activation: boolean): Promise<{ ok: true }> {
  await setUserActivation(accountId, activation);
  revalidatePath("/admin/users");
  return { ok: true };
}

/**
 * 운영진이 특정 회원을 대신 출석체크.
 * 회원이 폰을 못 가져온 경우를 위해.
 */
export async function proxyCheckout(
  adminId: string,
  params: {
    accountId: string;
    participationDate: string;
    participationTime: string;
    activation: string;
    location: string;
    isFounder: boolean;
  },
): Promise<AdminResult> {
  try {
    const { accountId, participationDate, participationTime, activation, location, isFounder } = params;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(participationDate)) {
      return { ok: false, message: "참여일 형식이 올바르지 않습니다." };
    }
    if (!/^\d{2}:\d{2}$/.test(participationTime)) {
      return { ok: false, message: "모임 개설 시간 형식이 올바르지 않습니다." };
    }
    if (!ALLOWED_ACTIVATION.has(activation)) {
      return { ok: false, message: "운동 종류가 올바르지 않습니다." };
    }
    if (!ALLOWED_LOCATION.has(location)) {
      return { ok: false, message: "장소가 올바르지 않습니다." };
    }

    const found = await findUserByAccountId(accountId);
    if (!found || found.length === 0) {
      return { ok: false, message: "해당 회원을 찾을 수 없습니다." };
    }
    const target = found[0] as { name: string | null; email: string | null; birthYear: number | string | null };
    const username = target.name ?? "";
    const userEmail = target.email ?? "";
    const userAge = String(target.birthYear ?? "");

    const already = await findExistingMeeting({
      accountId,
      meetingDate: participationDate,
      activation,
      location,
    });
    if (already) {
      return { ok: false, message: "이미 출석체크가 완료된 항목입니다." };
    }

    await insertMeeting({
      accountId,
      name: username,
      email: userEmail,
      birthYear: userAge,
      meeting_date: participationDate,
      meeting_time: participationTime,
      activation,
      location,
      founder: isFounder,
    });

    // 캐시된 랭킹 쿼리 무효화
    revalidateTag(MEETING_CACHE_TAG);

    // 비치명적 알림은 fire-and-forget — 운영진 응답 critical path 에서 분리.
    void sendDiscordNotification(
      `대리출석/${participationDate} ${participationTime}/${username}/${userAge}/${userEmail}/장소:${location}/개설자:${isFounder}/by ${adminId}`,
    ).catch((e) => console.error("[admin/users] discord notification failed", e));

    {
      const { month, day, hour, minute } = kstNotificationFromDateTime(participationDate, participationTime);
      const locationLabel = LOCATION_MAP[location] ?? location;
      void sendPushToAdmins({
        title: "🏃 출석 알림 (대리)",
        body: `${username}님이 ${locationLabel}에서 ${month}월 ${day}일 ${hour}:${minute} 출석했습니다 (대리)`,
        url: "/admin/activity",
      }).catch((e) => console.error("[admin/users] push failed", e));
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin/activity");
    return { ok: true };
  } catch (e) {
    console.error("[admin/users] proxyCheckout failed", e);
    return { ok: false, message: "대리 출석 중 오류가 발생했습니다." };
  }
}
