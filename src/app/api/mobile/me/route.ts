import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileSession } from "@/lib/auth/mobile-session";
import { getUserMonthlyCounts } from "@/lib/domain/meeting/queries";
import { currentYearMonthKST, formatYM, monthRangeFromYM } from "@/lib/time";
import { loadMobileUser } from "@/lib/services/mobile-user";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    const { startDay, endDay } = monthRangeFromYM(formatYM(currentYearMonthKST()));

    const [user, counts] = await Promise.all([
      loadMobileUser(session.accountId, {
        name: session.name,
        email: session.email,
        birthYear: session.birthYear,
      }),
      getUserMonthlyCounts({ accountId: session.accountId, startDay, endDay }),
    ]);

    return NextResponse.json({
      ok: true,
      user,
      monthlyParticipation: counts.participation,
      monthlyFounder: counts.founder,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/me] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "사용자 정보를 불러오지 못했습니다.");
  }
}
