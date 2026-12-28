import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { isAdminUser } from "@/lib/domain/admin/queries";

/** 한 요청 안에서 layout · page · 가드가 같은 조회를 되풀이하지 않도록 묶는다. */
export const getSession = cache(() => getServerSession(authOptions));

export const getViewer = cache(async (): Promise<{ accountId: string; isAdmin: boolean } | null> => {
  const session = await getSession();
  const accountId = session?.user?.id;
  if (!accountId) return null;
  return { accountId, isAdmin: await isAdminUser(accountId) };
});
