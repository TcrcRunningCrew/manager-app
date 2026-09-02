import { NextRequest, NextResponse } from "next/server";
import { mobileErrorResponse, requireMobileAdmin } from "@/lib/auth/mobile-session";
import { updateMeetingEntry, deleteMeetingEntry } from "@/lib/services/admin";
import type { MeetingUpdate } from "@/lib/domain/meeting/mutations";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireMobileAdmin(request);
    const id = params.id;
    if (!id) {
      return mobileErrorResponse(400, "invalid_request", "id 가 필요합니다.");
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return mobileErrorResponse(400, "invalid_request", "변경 사항이 없습니다.");
    }

    const changes: MeetingUpdate = {};
    if (typeof body.meeting_date === "string") changes.meeting_date = body.meeting_date;
    if (typeof body.meeting_time === "string" || body.meeting_time === null) {
      changes.meeting_time = body.meeting_time;
    }
    if (typeof body.activation === "string") changes.activation = body.activation;
    if (typeof body.location === "string") changes.location = body.location;
    if (typeof body.founder === "boolean") changes.founder = body.founder;

    if (Object.keys(changes).length === 0) {
      return mobileErrorResponse(400, "invalid_request", "변경 사항이 없습니다.");
    }

    const result = await updateMeetingEntry(id, changes);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: "update_failed", message: result.message },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/checkouts/:id] PATCH unexpected error", e);
    return mobileErrorResponse(500, "server_error", "수정 중 오류가 발생했습니다.");
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireMobileAdmin(request);
    const id = params.id;
    if (!id) {
      return mobileErrorResponse(400, "invalid_request", "id 가 필요합니다.");
    }

    const result = await deleteMeetingEntry(id);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: "delete_failed", message: result.message },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    console.error("[mobile/admin/checkouts/:id] DELETE unexpected error", e);
    return mobileErrorResponse(500, "server_error", "삭제 중 오류가 발생했습니다.");
  }
}
