"use server";

import { requireAdminAction } from "@/lib/auth/admin-guard";
import { toggleAdmin, toggleActivation, proxyCheckout } from "@/lib/services/admin";

type ToggleResult = { ok: true } | { ok: false; message: string };
const SAVE_FAILED = { ok: false, message: "저장하지 못했어요. 잠깐 뒤에 다시 해 주세요." } as const;

export async function toggleAdminAction(accountId: string, isAdmin: boolean): Promise<ToggleResult> {
  try {
    const adminId = await requireAdminAction();
    // 마지막 운영진이 스스로 빠져 아무도 못 들어오는 일을 막는다.
    if (adminId === accountId && !isAdmin) {
      return { ok: false, message: "내 권한은 다른 운영진이 끌 수 있어요." };
    }
    return await toggleAdmin(accountId, isAdmin);
  } catch (e) {
    console.error("[admin/users] toggleAdmin failed", e);
    return SAVE_FAILED;
  }
}

export async function toggleActivationAction(accountId: string, activation: boolean): Promise<ToggleResult> {
  try {
    await requireAdminAction();
    return await toggleActivation(accountId, activation);
  } catch (e) {
    console.error("[admin/users] toggleActivation failed", e);
    return SAVE_FAILED;
  }
}

/**
 * 운영진이 특정 회원을 대신 출석체크.
 * 회원이 폰을 못 가져온 경우를 위해.
 */
export async function proxyCheckoutAction(params: {
  accountId: string;
  participationDate: string;
  participationTime: string;
  activation: string;
  location: string;
  isFounder: boolean;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const adminId = await requireAdminAction();
    return await proxyCheckout(adminId, params);
  } catch (e) {
    console.error("[admin/users] proxyCheckout failed", e);
    return { ok: false, message: "출석을 저장하지 못했어요. 잠깐 뒤에 다시 해 주세요." };
  }
}
