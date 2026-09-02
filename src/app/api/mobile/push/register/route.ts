import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileSession } from "@/lib/auth/mobile-session";
import {
  deleteExpoToken,
  deleteExpoTokensByAccount,
  upsertExpoToken,
  type ExpoPlatform,
} from "@/lib/domain/push/expoTokens";

export const dynamic = "force-dynamic";

const TOKEN_PREFIXES = ["ExponentPushToken[", "ExpoPushToken["];

function isValidExpoToken(token: unknown): token is string {
  return typeof token === "string" && TOKEN_PREFIXES.some((p) => token.startsWith(p));
}

function isValidPlatform(platform: unknown): platform is ExpoPlatform {
  return platform === "ios" || platform === "android";
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    const body = await request.json().catch(() => null);

    const token = body?.token;
    const platform = body?.platform;

    if (!isValidExpoToken(token)) {
      return mobileErrorResponse(400, "invalid_token", "유효한 Expo 푸시 토큰이 아닙니다.");
    }
    if (!isValidPlatform(platform)) {
      return mobileErrorResponse(400, "invalid_platform", "platform 은 ios 또는 android 여야 합니다.");
    }

    await upsertExpoToken(session.accountId, token, platform);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/push/register] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "푸시 토큰 등록에 실패했습니다.");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireMobileSession(request);
    // DELETE 는 본문 없이 오는 경우가 많다 — 본문이 없으면 계정의 모든 토큰 삭제.
    const body = await request.json().catch(() => null);
    const token = body?.token;

    if (token === undefined || token === null) {
      await deleteExpoTokensByAccount(session.accountId);
      return NextResponse.json({ ok: true });
    }

    if (!isValidExpoToken(token)) {
      return mobileErrorResponse(400, "invalid_token", "유효한 Expo 푸시 토큰이 아닙니다.");
    }

    await deleteExpoToken(token, session.accountId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/push/register] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "푸시 토큰 삭제에 실패했습니다.");
  }
}
