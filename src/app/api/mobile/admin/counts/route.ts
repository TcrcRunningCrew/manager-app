import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { getAdminCounts } from "@/lib/domain/admin/queries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireMobileAdmin(request);
    const counts = await getAdminCounts();
    return NextResponse.json({ ok: true, counts });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/counts] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "통계를 불러오지 못했습니다.");
  }
}
