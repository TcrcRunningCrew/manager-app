import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { toggleAdmin, toggleActivation } from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { accountId: string } },
) {
  try {
    await requireMobileAdmin(request);
    const accountId = params.accountId;
    if (!accountId) {
      return mobileErrorResponse(400, "invalid_request", "accountId 가 필요합니다.");
    }

    const body = await request.json().catch(() => null);
    const hasIsAdmin = typeof body?.isAdmin === "boolean";
    const hasActivation = typeof body?.activation === "boolean";
    if (!hasIsAdmin && !hasActivation) {
      return mobileErrorResponse(400, "invalid_request", "변경할 항목이 없습니다.");
    }

    if (hasIsAdmin) {
      await toggleAdmin(accountId, body.isAdmin as boolean);
    }
    if (hasActivation) {
      await toggleActivation(accountId, body.activation as boolean);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/users/:accountId] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "회원 정보를 수정하지 못했습니다.");
  }
}
