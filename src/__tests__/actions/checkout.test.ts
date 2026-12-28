import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next-auth", () => ({ getServerSession: vi.fn() }));
vi.mock("@/lib/auth/options", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("@/lib/domain/user/queries", () => ({ findUserByAccountId: vi.fn() }));
vi.mock("@/lib/domain/meeting/mutations", () => ({ insertMeeting: vi.fn() }));
vi.mock("@/lib/domain/meeting/queries", () => ({
  MEETING_CACHE_TAG: "meeting-aggregate",
  findExistingMeeting: vi.fn(),
  getParticipationByDateRange: vi.fn().mockResolvedValue([]),
  getFounderMeetingsByDateRange: vi.fn().mockResolvedValue([]),
}));
vi.mock("@/lib/domain/discord/notifications", () => ({ sendDiscordNotification: vi.fn() }));
vi.mock("@/lib/push/vapid", () => ({ sendPushToAdmins: vi.fn() }));

import { getServerSession } from "next-auth";
import { checkoutAction } from "@/app/(main)/checkout/actions";
import { findUserByAccountId } from "@/lib/domain/user/queries";
import { insertMeeting } from "@/lib/domain/meeting/mutations";
import { findExistingMeeting } from "@/lib/domain/meeting/queries";
import { sendDiscordNotification } from "@/lib/domain/discord/notifications";
import { sendPushToAdmins } from "@/lib/push/vapid";

const mockFindUser = vi.mocked(findUserByAccountId);
const mockInsert = vi.mocked(insertMeeting);
const mockDiscord = vi.mocked(sendDiscordNotification);

const params = {
  participationDate: "2025-01-15",
  participationTime: "07:30",
  activation: "1",
  location: "2",
  isFounder: false,
};
const dbUser = { accountId: "kakao-123", name: "홍길동", email: "hong@test.com", birthYear: "90" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getServerSession).mockResolvedValue({ user: { id: "kakao-123" } });
  vi.mocked(findExistingMeeting).mockResolvedValue(false);
  mockFindUser.mockResolvedValue([dbUser]);
  mockInsert.mockResolvedValue([{ _id: 1 }]);
});

describe("checkoutAction", () => {
  it("로그인하지 않으면 저장하지 않는다", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    expect((await checkoutAction(params)).success).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("미등록 회원이면 실패 응답을 반환한다", async () => {
    mockFindUser.mockResolvedValue([]);
    const result = await checkoutAction(params);
    expect(result).toMatchObject({ success: false, message: "아직 가입 전이에요. 가입하면 출석할 수 있어요." });
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("이미 출석한 항목이면 저장하지 않는다", async () => {
    vi.mocked(findExistingMeeting).mockResolvedValue(true);
    expect((await checkoutAction(params)).success).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("코드표에 없는 장소는 거절한다", async () => {
    expect((await checkoutAction({ ...params, location: "한강" })).success).toBe(false);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("저장하면 운영진에게 알리고 성공 응답을 반환한다", async () => {
    expect(await checkoutAction(params)).toMatchObject({ success: true, message: "출석 완료" });
    expect(mockDiscord).toHaveBeenCalledOnce();
    expect(sendPushToAdmins).toHaveBeenCalledWith({
      title: "홍길동님이 출석했어요",
      body: "1월 15일 07:30 · 서현 황새울공원",
      url: "/admin/activity?from=2025-01-15&to=2025-01-15",
    });
  });

  it("알림이 실패해도 출석은 성공이다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockDiscord.mockRejectedValue(new Error("down"));
    vi.mocked(sendPushToAdmins).mockRejectedValue(new Error("down"));
    expect((await checkoutAction(params)).success).toBe(true);
  });

  it("출석 삽입 실패(falsy 반환) 시 에러 응답을 반환한다", async () => {
    mockInsert.mockResolvedValue(null as never);
    expect(await checkoutAction(params)).toMatchObject({ success: false, message: "출석체크 에러 운영진 문의" });
    expect(mockDiscord).not.toHaveBeenCalled();
  });

  it("DB 회원 정보로 insertMeeting을 호출한다", async () => {
    await checkoutAction({ ...params, isFounder: true });
    expect(mockInsert).toHaveBeenCalledWith({
      accountId: "kakao-123", name: "홍길동", email: "hong@test.com", birthYear: "90",
      meeting_date: "2025-01-15", meeting_time: "07:30", activation: "1", location: "2", founder: true,
    });
  });
});
