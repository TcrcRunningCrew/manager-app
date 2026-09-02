import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { getAdminPushStatus } from "@/lib/domain/admin/queries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireMobileAdmin(request);
    const admins = await getAdminPushStatus();
    return NextResponse.json({ ok: true, admins });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/push/status] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "운영진 푸시 상태를 불러오지 못했습니다.");
  }
}
