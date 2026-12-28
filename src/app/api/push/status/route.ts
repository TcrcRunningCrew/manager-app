import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { getPushSubscription } from "@/lib/domain/push/subscriptions";

/** 이 기기(endpoint)가 지금 알림을 받는 기기로 저장돼 있는지. */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const row = await getPushSubscription(session.user.id);
  const saved = (row?.subscription as { endpoint?: string } | undefined)?.endpoint;
  return NextResponse.json({ active: Boolean(saved && saved === body?.endpoint) });
}
