"use server";

import { requireAdminAction } from "@/lib/auth/admin-guard";
import { toggleAdmin, toggleActivation, proxyCheckout } from "@/lib/services/admin";

export async function toggleAdminAction(accountId: string, isAdmin: boolean) {
  await requireAdminAction();
  return await toggleAdmin(accountId, isAdmin);
}

export async function toggleActivationAction(accountId: string, activation: boolean) {
  await requireAdminAction();
  return await toggleActivation(accountId, activation);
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
    return { ok: false, message: "대리 출석 중 오류가 발생했습니다." };
  }
}
