import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { fetchMoreCheckouts } from "@/lib/services/admin";

export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  try {
    await requireMobileAdmin(request);
    const { searchParams } = new URL(request.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");
    if (from && !DATE_RE.test(from)) {
      return mobileErrorResponse(400, "invalid_from", "from 날짜 형식이 올바르지 않습니다.");
    }
    if (to && !DATE_RE.test(to)) {
      return mobileErrorResponse(400, "invalid_to", "to 날짜 형식이 올바르지 않습니다.");
    }

    const offsetRaw = Number(searchParams.get("offset") ?? "0");
    const limitRaw = Number(searchParams.get("limit") ?? "30");
    if (!Number.isFinite(offsetRaw) || !Number.isFinite(limitRaw)) {
      return mobileErrorResponse(400, "invalid_paging", "offset/limit 값이 올바르지 않습니다.");
    }

    const result = await fetchMoreCheckouts({
      filter: { from, to },
      offset: Math.max(Math.trunc(offsetRaw), 0),
      limit: Math.trunc(limitRaw),
    });

    if (!result.ok) {
      return mobileErrorResponse(500, "server_error", result.message);
    }

    return NextResponse.json({ ok: true, items: result.items, hasMore: result.hasMore });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/checkouts] unexpected error", e);
    return mobileErrorResponse(500, "server_error", "출석 목록을 불러오지 못했습니다.");
  }
}
