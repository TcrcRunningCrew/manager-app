import { findUserByAccountId } from "@/lib/domain/user/queries";
import { createUser, updateUserInfo } from "@/lib/domain/user/mutations";
import { sendDiscordNotification } from "@/lib/domain/discord/notifications";

const NAME_RE = /^[^\x00-\x1f\x7f]{2,5}$/;
const BIRTH_RE = /^(\d{2}|\d{4})$/;
const EMAIL_RE = /^[a-zA-Z0-9+\-_.]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

// Discord webhook content sanitization: 제어문자/mention/마크다운 토큰 제거
export function sanitizeForDiscord(s: string, max: number): string {
  return s
    .replace(/[\x00-\x1f\x7f]/g, " ")
    .replace(/@(everyone|here)/gi, "@$1​")
    .replace(/<@[!&]?\d+>/g, "")
    .slice(0, max)
    .trim();
}

export type SignupParams = {
  name: string;
  birthYear: string;
  email: string;
};

export type SignupResult =
  | { success: true; mode: "create" | "update"; name: string; birthYear: string; email: string }
  | { success: false; reason: string };

/**
 * 회원가입/정보수정. accountId 는 호출자(Server Action / API route)가 인증 후 넘긴다.
 */
export async function signup(accountId: string, params: SignupParams): Promise<SignupResult> {
  const name = (params.name ?? "").trim();
  const birthYearRaw = (params.birthYear ?? "").trim();
  const email = (params.email ?? "").trim();

  if (!NAME_RE.test(name)) {
    return { success: false, reason: "invalid_name" };
  }
  if (!BIRTH_RE.test(birthYearRaw)) {
    return { success: false, reason: "invalid_birth_year" };
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return { success: false, reason: "invalid_email" };
  }
  const birthYear = birthYearRaw.length === 4 ? birthYearRaw.slice(-2) : birthYearRaw;

  let mode: "create" | "update";
  try {
    const res = await findUserByAccountId(accountId);
    if (res && res.length > 0 && res[0]) {
      mode = "update";
      await updateUserInfo({ name, birthYear, email, accountId });
    } else {
      mode = "create";
      await createUser({ name, birthYear, email, accountId });
    }
  } catch (err) {
    // 세션의 accountId 자체는 식별자라 운영 디버그를 위해 남기되, name/email은 빼서 로그 PII 면적을 줄임
    console.error("[signup] DB write failed", { accountId, mode: undefined, err });
    throw err;
  }

  // Discord 알림은 부수효과. 응답을 막지 않음.
  void sendDiscordNotification(
    `회원${mode === "create" ? "등록" : "수정"}/${sanitizeForDiscord(name, 50)}/${birthYear}/${sanitizeForDiscord(email, 254)}`,
  ).catch((err) => console.error("[signup] discord notification failed (non-fatal)", err));

  return { success: true, mode, name, birthYear, email };
}

export async function reportSignupError(
  accountId: string,
  payload: { stage: string; message: string; userAgent?: string },
): Promise<void> {
  const stage = sanitizeForDiscord(payload.stage ?? "", 40);
  const message = sanitizeForDiscord(payload.message ?? "", 500);
  const userAgent = sanitizeForDiscord(payload.userAgent ?? "", 200);

  void sendDiscordNotification(
    `[signup-error] account=${accountId} stage=${stage} ua=${userAgent} msg=${message}`,
  ).catch((err) => console.error("[signup] reportSignupError discord failed", err));
}
