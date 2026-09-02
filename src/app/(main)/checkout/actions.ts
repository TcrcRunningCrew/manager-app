"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { checkout, type CheckoutParams, type CheckoutRankingData } from "@/lib/services/checkout";

export async function checkoutAction(
  params: CheckoutParams,
): Promise<{ success: boolean; message: string; rankingData?: CheckoutRankingData }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, message: "로그인이 필요합니다." };
    }

    return await checkout(session.user.id, params, {
      name: session.user.name,
      email: session.user.email,
      birthYear: session.user.birthYear,
    });
  } catch (e) {
    console.error("[checkout] unexpected error:", e);
    return { success: false, message: "출석체크 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요." };
  }
}
