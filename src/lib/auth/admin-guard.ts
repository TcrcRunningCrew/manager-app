import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth/viewer";

/**
 * RSC 페이지 가드: 관리자가 아니면 / 로 리다이렉트. 통과 시 accountId 반환.
 */
export async function requireAdminPage(): Promise<string> {
  const viewer = await getViewer();
  if (!viewer?.isAdmin) redirect("/");
  return viewer.accountId;
}

/**
 * Server Action 가드: 관리자가 아니면 throw. 통과 시 accountId 반환.
 */
export async function requireAdminAction(): Promise<string> {
  const viewer = await getViewer();
  if (!viewer) throw new Error("Unauthorized");
  if (!viewer.isAdmin) throw new Error("Forbidden");
  return viewer.accountId;
}
