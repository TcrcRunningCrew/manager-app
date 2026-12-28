"use server";

import { requireAdminAction } from "@/lib/auth/admin-guard";
import { type MeetingUpdate } from "@/lib/domain/meeting/mutations";
import { type CheckoutFilter, type RecentCheckout } from "@/lib/domain/admin/queries";
import {
  updateMeetingEntry,
  deleteMeetingEntry,
  fetchMoreCheckouts,
} from "@/lib/services/admin";

export type ActionResult = { ok: true } | { ok: false; message: string };

export async function updateMeetingAction(
  id: string | number,
  changes: MeetingUpdate,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    return await updateMeetingEntry(id, changes);
  } catch (e) {
    console.error("[admin/activity] updateMeeting failed", e);
    return { ok: false, message: "고치지 못했어요. 잠깐 뒤에 다시 해 주세요." };
  }
}

export async function deleteMeetingAction(
  id: string | number,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    return await deleteMeetingEntry(id);
  } catch (e) {
    console.error("[admin/activity] deleteMeeting failed", e);
    return { ok: false, message: "지우지 못했어요. 잠깐 뒤에 다시 해 주세요." };
  }
}

export async function fetchMoreCheckoutsAction(params: {
  filter: CheckoutFilter;
  offset: number;
  limit: number;
}): Promise<{ ok: true; items: RecentCheckout[]; hasMore: boolean } | { ok: false; message: string }> {
  try {
    await requireAdminAction();
    return await fetchMoreCheckouts(params);
  } catch (e) {
    console.error("[admin/activity] fetchMore failed", e);
    return { ok: false, message: "더 불러오지 못했어요. 잠깐 뒤에 다시 해 주세요." };
  }
}
