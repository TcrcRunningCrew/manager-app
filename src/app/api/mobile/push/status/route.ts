import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileSession } from "@/lib/auth/mobile-session";
import { hasExpoToken } from "@/lib/domain/push/expoTokens";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    const registered = await hasExpoToken(session.accountId);
    return NextResponse.json({ ok: true, registered });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/push/status] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "푸시 상태를 불러오지 못했습니다.");
  }
}
