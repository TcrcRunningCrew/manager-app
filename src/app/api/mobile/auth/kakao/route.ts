import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, signMobileToken } from "@/lib/auth/mobile-session";
import { findUserByAccountId } from "@/lib/domain/user/queries";
import { isAdminUser } from "@/lib/domain/admin/queries";
import { buildMobileUser } from "@/lib/services/mobile-user";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const redirectUri = typeof body?.redirectUri === "string" ? body.redirectUri.trim() : "";

    if (!code || !redirectUri) {
      return mobileErrorResponse(400, "invalid_request", "code, redirectUri 가 필요합니다.");
    }

    const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: process.env.KAKAO_CLIENT_ID || "",
        client_secret: process.env.KAKAO_CLIENT_SECRET || "",
        redirect_uri: redirectUri,
        code,
      }),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      console.error("[mobile/auth/kakao] token exchange failed", tokenRes.status);
      return mobileErrorResponse(400, "kakao_token_failed", "카카오 로그인에 실패했습니다.");
    }
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return mobileErrorResponse(400, "kakao_token_failed", "카카오 로그인에 실패했습니다.");
    }

    const meRes = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      cache: "no-store",
    });
    if (!meRes.ok) {
      console.error("[mobile/auth/kakao] user/me failed", meRes.status);
      return mobileErrorResponse(400, "kakao_profile_failed", "카카오 사용자 정보를 가져오지 못했습니다.");
    }
    const me = (await meRes.json()) as {
      id?: number | string;
      kakao_account?: { email?: string; profile?: { nickname?: string } };
    };

    const providerAccountId = me.id !== undefined && me.id !== null ? String(me.id) : "";
    if (!providerAccountId) {
      console.error("[mobile/auth/kakao] providerAccountId 누락");
      return mobileErrorResponse(400, "kakao_profile_failed", "카카오 사용자 정보를 가져오지 못했습니다.");
    }

    let name = me.kakao_account?.profile?.nickname ?? "";
    let email = me.kakao_account?.email ?? "";
    let birthYear = "";
    let isExistingUser = false;
    let lookupFailed = false;

    try {
      const res = await findUserByAccountId(providerAccountId);
      if (res && res.length > 0 && res[0]) {
        isExistingUser = true;
        // 웹 signIn 콜백과 동일하게 DB 값으로 덮어쓴다.
        email = res[0].email ?? "";
        name = res[0].name ?? "";
        birthYear = String(res[0].birthYear ?? "");
      }
    } catch (err) {
      // 웹 signIn 콜백과 동일: Supabase 조회 실패해도 로그인 자체는 허용 (기존 사용자 보호)
      console.error("[mobile/auth/kakao] Supabase 조회 실패:", err);
      lookupFailed = true;
    }

    // 신규 사용자는 카카오 이메일 동의가 필수.
    if (!lookupFailed && !isExistingUser && !email) {
      console.warn("[mobile/auth/kakao] 신규 가입자 이메일 동의 누락:", providerAccountId);
      return mobileErrorResponse(400, "email_required", "카카오 이메일 제공 동의가 필요합니다.");
    }

    const isAdmin = await isAdminUser(providerAccountId).catch(() => false);
    const token = await signMobileToken({ sub: providerAccountId, name, email, birthYear });

    return NextResponse.json({
      ok: true,
      token,
      user: buildMobileUser({ id: providerAccountId, name, email, birthYear, isAdmin }),
    });
  } catch (e) {
    console.error("[mobile/auth/kakao] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "로그인 처리 중 오류가 발생했습니다.");
  }
}
