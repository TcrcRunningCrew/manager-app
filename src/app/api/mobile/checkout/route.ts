import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileSession } from "@/lib/auth/mobile-session";
import { checkout } from "@/lib/services/checkout";
import { ALREADY_CHECKED_IN } from "@/lib/domain/meeting/constants";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    const body = await request.json().catch(() => null);

    const result = await checkout(
      session.accountId,
      {
        participationDate: typeof body?.participationDate === "string" ? body.participationDate : "",
        participationTime: typeof body?.participationTime === "string" ? body.participationTime : "",
        activation: typeof body?.activation === "string" ? body.activation : "",
        location: typeof body?.location === "string" ? body.location : "",
        isFounder: body?.isFounder === true || body?.isFounder === "true",
      },
      { name: session.name, email: session.email, birthYear: session.birthYear },
    );

    if (!result.success) {
      const status = result.message === ALREADY_CHECKED_IN ? 409 : 400;
      const error = status === 409 ? "already_checked_in" : "checkout_failed";
      return NextResponse.json({ ok: false, error, message: result.message }, { status });
    }

    return NextResponse.json({
      ok: true,
      message: result.message,
      rankingData: result.rankingData,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/checkout] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "출석체크 중 오류가 발생했습니다.");
  }
}
