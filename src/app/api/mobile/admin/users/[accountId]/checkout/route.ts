import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { proxyCheckout } from "@/lib/services/admin";
import { ALREADY_CHECKED_IN } from "@/lib/domain/meeting/constants";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: { accountId: string } },
) {
  try {
    const admin = await requireMobileAdmin(request);
    const accountId = params.accountId;
    if (!accountId) {
      return mobileErrorResponse(400, "invalid_request", "accountId 가 필요합니다.");
    }

    const body = await request.json().catch(() => null);
    const result = await proxyCheckout(admin.accountId, {
      accountId,
      participationDate: typeof body?.participationDate === "string" ? body.participationDate : "",
      participationTime: typeof body?.participationTime === "string" ? body.participationTime : "",
      activation: typeof body?.activation === "string" ? body.activation : "",
      location: typeof body?.location === "string" ? body.location : "",
      isFounder: body?.isFounder === true || body?.isFounder === "true",
    });

    if (!result.ok) {
      const status = result.message === ALREADY_CHECKED_IN ? 409 : 400;
      const error = status === 409 ? "already_checked_in" : "proxy_checkout_failed";
      return NextResponse.json({ ok: false, error, message: result.message }, { status });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/users/:accountId/checkout] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "대리 출석 중 오류가 발생했습니다.");
  }
}
