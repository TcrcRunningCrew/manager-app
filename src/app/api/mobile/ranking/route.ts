import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileSession } from "@/lib/auth/mobile-session";
import {
  fetchOverallRanking,
  fetchParticipationRanking,
  fetchFounderRanking,
} from "@/lib/services/ranking";
import { currentYearMonthKST, formatYM } from "@/lib/time";

export const dynamic = "force-dynamic";

const TYPES = new Set(["overall", "participation", "founder"]);

export async function GET(request: NextRequest) {
  try {
    await requireMobileSession(request);

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") ?? "overall";
    const month = searchParams.get("month") ?? formatYM(currentYearMonthKST());

    if (!TYPES.has(type)) {
      return mobileErrorResponse(400, "invalid_type", "랭킹 종류가 올바르지 않습니다.");
    }
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return mobileErrorResponse(400, "invalid_month", "월 형식이 올바르지 않습니다.");
    }

    const items =
      type === "participation"
        ? await fetchParticipationRanking(month)
        : type === "founder"
          ? await fetchFounderRanking(month)
          : await fetchOverallRanking(month);

    return NextResponse.json({ ok: true, month, items });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/ranking] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "랭킹을 불러오지 못했습니다.");
  }
}
