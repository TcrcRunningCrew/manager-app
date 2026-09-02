import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { getAllUsers } from "@/lib/domain/admin/queries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireMobileAdmin(request);
    const users = await getAllUsers();
    return NextResponse.json({ ok: true, users });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/users] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "회원 목록을 불러오지 못했습니다.");
  }
}
