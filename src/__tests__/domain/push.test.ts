import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("web-push", () => ({ default: { setVapidDetails: vi.fn(), sendNotification: vi.fn() } }));
vi.mock("@/lib/push/expo", () => ({ sendExpoPushToAdmins: vi.fn() }));
vi.mock("@/lib/domain/push/subscriptions", () => ({
  getAdminSubscriptions: vi.fn(),
  getPushSubscription: vi.fn(),
  deletePushSubscription: vi.fn(),
}));

import webpush from "web-push";
import { deletePushSubscription, getAdminSubscriptions, getPushSubscription } from "@/lib/domain/push/subscriptions";

const send = vi.mocked(webpush.sendNotification);
const sub = (id: string) => ({ account_id: id, subscription: { endpoint: `https://push/${id}` } });

async function load() {
  vi.stubEnv("VAPID_PUBLIC_KEY", "p");
  vi.stubEnv("VAPID_PRIVATE_KEY", "k");
  vi.resetModules();
  return import("@/lib/push/vapid");
}

beforeEach(() => vi.clearAllMocks());

describe("web push", () => {
  it("사라진 기기(410)의 구독만 지우고 일시 오류는 남긴다", async () => {
    vi.mocked(getAdminSubscriptions).mockResolvedValue([sub("ok"), sub("gone"), sub("busy")]);
    send.mockImplementation(async (s) => {
      if (s.endpoint.endsWith("gone")) throw Object.assign(new Error(), { statusCode: 410 });
      if (s.endpoint.endsWith("busy")) throw Object.assign(new Error(), { statusCode: 503 });
      return {} as never;
    });
    const { sendPushToAdmins } = await load();
    await sendPushToAdmins({ title: "t", body: "b" });
    expect(vi.mocked(deletePushSubscription).mock.calls).toEqual([["gone", "https://push/gone"]]);
  });
  it("받을 기기가 없으면 보냈다고 하지 않는다", async () => {
    vi.mocked(getPushSubscription).mockResolvedValue(null);
    const { sendWebPushToAccount } = await load();
    expect(await sendWebPushToAccount("a", { title: "t", body: "b" })).toEqual({ sent: 0, failed: 0 });
  });
});
