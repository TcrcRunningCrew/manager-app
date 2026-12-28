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
      return { success: false, message: "로그인하면 출석할 수 있어요." };
    }

    return await checkout(session.user.id, params, {
      name: session.user.name,
      email: session.user.email,
      birthYear: session.user.birthYear,
    });
  } catch (e) {
    console.error("[checkout] unexpected error:", e);
    return { success: false, message: "출석을 저장하지 못했어요. 잠깐 뒤에 다시 해 주세요." };
  }
}
