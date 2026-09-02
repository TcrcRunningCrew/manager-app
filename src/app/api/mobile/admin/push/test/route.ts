import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { sendPushToAdmins } from "@/lib/push/vapid";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    await requireMobileAdmin(request);
    await sendPushToAdmins({
      title: "테스트 알림",
      body: "푸시 알림이 정상적으로 작동합니다!",
      url: "/admin",
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/push/test] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "테스트 알림 발송에 실패했습니다.");
  }
}
