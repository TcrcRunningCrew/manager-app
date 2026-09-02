import { SignJWT, jwtVerify } from "jose";
import { Temporal } from "temporal-polyfill";
import { NextResponse } from "next/server";
import { isAdminUser } from "@/lib/domain/admin/queries";

export type MobileSession = {
  accountId: string;
  name: string;
  email: string;
  birthYear: string;
};

export type MobileTokenPayload = {
  sub: string;
  name: string;
  email: string;
  birthYear: string;
};

const TOKEN_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

// CryptoKey 로 임포트해 두면 런타임(Node/Edge)과 테스트 환경(jsdom)의
// Uint8Array realm 차이에 영향을 받지 않는다.
async function getSecretKey(): Promise<CryptoKey> {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET is not configured");
  }
  return await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/**
 * 모바일 앱용 HS256 JWT 발급. NEXTAUTH_SECRET 으로 서명한다.
 */
export async function signMobileToken(payload: MobileTokenPayload): Promise<string> {
  const nowSeconds = Math.floor(Temporal.Now.instant().epochMilliseconds / 1000);
  return await new SignJWT({
    name: payload.name,
    email: payload.email,
    birthYear: payload.birthYear,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt(nowSeconds)
    .setExpirationTime(nowSeconds + TOKEN_MAX_AGE_SECONDS)
    .sign(await getSecretKey());
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

/**
 * Authorization: Bearer <token> 을 검증해 세션을 돌려준다. 실패 시 null.
 */
export async function getMobileSession(req: Request): Promise<MobileSession | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, await getSecretKey(), { algorithms: ["HS256"] });
    const sub = typeof payload.sub === "string" ? payload.sub : "";
    if (!sub) return null;
    return {
      accountId: sub,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : "",
      birthYear: typeof payload.birthYear === "string" ? payload.birthYear : "",
    };
  } catch {
    return null;
  }
}

export function mobileErrorResponse(status: number, error: string, message: string) {
  return NextResponse.json({ ok: false, error, message }, { status });
}

/**
 * 인증 필수 라우트 가드. 실패 시 401 Response 를 throw 한다.
 */
export async function requireMobileSession(req: Request): Promise<MobileSession> {
  const session = await getMobileSession(req);
  if (!session) {
    throw mobileErrorResponse(401, "unauthenticated", "로그인이 필요합니다.");
  }
  return session;
}

/**
 * 관리자 전용 라우트 가드. 미인증 401 / 비관리자 403 Response 를 throw 한다.
 */
export async function requireMobileAdmin(req: Request): Promise<MobileSession> {
  const session = await requireMobileSession(req);
  const ok = await isAdminUser(session.accountId);
  if (!ok) {
    throw mobileErrorResponse(403, "forbidden", "권한이 없습니다.");
  }
  return session;
}
