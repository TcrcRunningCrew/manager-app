"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import {
  signup,
  reportSignupError as reportSignupErrorService,
  type SignupParams,
} from "@/lib/services/signup";

export async function signupAction(params: SignupParams) {
  const session = await getServerSession(authOptions);
  const accountId = session?.user?.id;
  if (!accountId) {
    return { success: false as const, reason: "unauthenticated" };
  }

  const result = await signup(accountId, params);
  if (!result.success) {
    return { success: false as const, reason: result.reason };
  }
  return { success: true as const, mode: result.mode };
}

// 클라이언트 catch 진단용 (인증된 사용자만 발사 가능).
export async function reportSignupError(payload: {
  stage: string;
  message: string;
  userAgent?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    // 비로그인 진단 노이즈는 거부 — open relay 차단
    return;
  }
  await reportSignupErrorService(session.user.id, payload);
}
