"use server";

import { requireAdminAction } from "@/lib/auth/admin-guard";
import { sendWebPushToAccount } from "@/lib/push/vapid";

/** 누른 사람에게만 보낸다. 시험할 때마다 운영진 모두의 폰이 울리지 않게 한다. */
export async function sendTestPushAction(): Promise<{ ok: boolean }> {
  try {
    const accountId = await requireAdminAction();
    const { sent } = await sendWebPushToAccount(accountId, {
      title: "알림이 잘 와요",
      body: "크루원이 출석하면 이렇게 알려 드려요.",
      url: "/admin/push",
    });
    return { ok: sent > 0 };
  } catch (e) {
    console.error("[admin/push] test push failed", e);
    return { ok: false };
  }
}
