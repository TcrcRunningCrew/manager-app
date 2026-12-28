import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileSession } from "@/lib/auth/mobile-session";
import { loadMobileUser } from "@/lib/services/mobile-user";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    const user = await loadMobileUser(session.accountId, {
      name: session.name,
      email: session.email,
      birthYear: session.birthYear,
    });

    const payload = JSON.stringify({ id: user.id, name: user.name, email: user.email });
    return NextResponse.json({ ok: true, payload });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/checkout/qr] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "QR 정보를 불러오지 못했습니다.");
  }
}
