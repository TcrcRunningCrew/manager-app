import { findUserByAccountId } from "@/lib/domain/user/queries";
import { isAdminUser } from "@/lib/domain/admin/queries";

export type MobileUser = {
  id: string;
  name: string;
  email: string;
  birthYear: string;
  isRegistered: boolean;
  isAdmin: boolean;
};

export function buildMobileUser(params: {
  id: string;
  name: string;
  email: string;
  birthYear: string;
  isAdmin: boolean;
}): MobileUser {
  const { id, name, email, birthYear, isAdmin } = params;
  return {
    id,
    name,
    email,
    birthYear,
    isRegistered: birthYear !== "" && name !== "",
    isAdmin,
  };
}

/**
 * DB 를 우선하고, 없으면 fallback(카카오/토큰 클레임)을 사용해 MobileUser 를 만든다.
 */
export async function loadMobileUser(
  accountId: string,
  fallback?: { name?: string | null; email?: string | null; birthYear?: string | null },
): Promise<MobileUser> {
  const [rows, isAdmin] = await Promise.all([
    findUserByAccountId(accountId).catch(() => null),
    isAdminUser(accountId).catch(() => false),
  ]);

  const row = rows && rows.length > 0 ? (rows[0] as {
    name: string | null;
    email: string | null;
    birthYear: number | string | null;
  }) : null;

  return buildMobileUser({
    id: accountId,
    name: row?.name ?? fallback?.name ?? "",
    email: row?.email ?? fallback?.email ?? "",
    birthYear: row ? String(row.birthYear ?? "") : (fallback?.birthYear ?? ""),
    isAdmin,
  });
}
