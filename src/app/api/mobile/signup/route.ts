import { NextRequest, NextResponse } from "next/server";
import {
  mobileErrorResponse,
  requireMobileSession,
  signMobileToken,
} from "@/lib/auth/mobile-session";
import { signup } from "@/lib/services/signup";
import { loadMobileUser } from "@/lib/services/mobile-user";

export const dynamic = "force-dynamic";

const REASON_MESSAGES: Record<string, string> = {
  invalid_name: "이름 형식이 올바르지 않습니다.",
  invalid_birth_year: "출생연도 형식이 올바르지 않습니다.",
  invalid_email: "이메일 형식이 올바르지 않습니다.",
};

export async function POST(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    const body = await request.json().catch(() => null);

    const result = await signup(session.accountId, {
      name: typeof body?.name === "string" ? body.name : "",
      birthYear: typeof body?.birthYear === "string" ? body.birthYear : "",
      email: typeof body?.email === "string" ? body.email : "",
    });

    if (!result.success) {
      return mobileErrorResponse(
        400,
        result.reason,
        REASON_MESSAGES[result.reason] ?? "입력값이 올바르지 않습니다.",
      );
    }

    const user = await loadMobileUser(session.accountId, {
      name: result.name,
      email: result.email,
      birthYear: result.birthYear,
    });
    const token = await signMobileToken({
      sub: session.accountId,
      name: user.name,
      email: user.email,
      birthYear: user.birthYear,
    });

    return NextResponse.json({ ok: true, token, user });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/signup] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "회원가입 처리 중 오류가 발생했습니다.");
  }
}
