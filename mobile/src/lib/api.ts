import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";
const TOKEN_KEY = "tcrc_token";

export class ApiError extends Error {
  status: number;
  error?: string;

  constructor(status: number, message: string, error?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.error = error;
  }
}

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean; // default true
  query?: Record<string, string | number | boolean | undefined>;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, query } = options;

  let url = `${API_URL}${path}`;
  if (query) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) params.set(key, String(value));
    });
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    // no body / non-JSON response
  }

  if (!res.ok || json?.ok === false) {
    const message = json?.message ?? json?.error ?? `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message, json?.error);
  }

  return json as T;
}

// ---------------------------------------------------------------------------
// Shared types (mirrors docs/mobile-api.md)
// ---------------------------------------------------------------------------

export type MobileUser = {
  id: string;
  name: string;
  email: string;
  birthYear: string;
  isRegistered: boolean;
  isAdmin: boolean;
};

export type CheckoutRankingData = Record<string, unknown>;

export type RankingItem = {
  name: string;
  birthYear: number;
  score: number;
};

export type RankingType = "overall" | "participation" | "founder";

export type CheckoutInput = {
  participationDate: string; // YYYY-MM-DD
  participationTime: string; // HH:mm
  activation: "1" | "2" | "3" | "4";
  location: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
  isFounder: boolean;
};

export type AdminCounts = Record<string, unknown>;
export type AdminUser = Record<string, unknown>;
export type RecentCheckout = Record<string, unknown>;
export type MeetingUpdate = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export function loginWithKakao(input: { code: string; redirectUri: string }) {
  return request<{ ok: true; token: string; user: MobileUser }>("/api/mobile/auth/kakao", {
    method: "POST",
    body: input,
    auth: false,
  });
}

export function getMe() {
  return request<{
    ok: true;
    user: MobileUser;
    monthlyParticipation: number;
    monthlyFounder: number;
  }>("/api/mobile/me");
}

export function signup(input: { name: string; birthYear: string; email: string }) {
  return request<{ ok: true; token: string; user: MobileUser }>("/api/mobile/signup", {
    method: "POST",
    body: input,
  });
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

export function checkout(input: CheckoutInput) {
  return request<{ ok: true; message: string; rankingData: CheckoutRankingData }>(
    "/api/mobile/checkout",
    { method: "POST", body: input }
  );
}

export function getCheckoutQr() {
  return request<{ ok: true; payload: string }>("/api/mobile/checkout/qr");
}

// ---------------------------------------------------------------------------
// Ranking
// ---------------------------------------------------------------------------

export function getRanking(params: { type: RankingType; month: string }) {
  return request<{ ok: true; month: string; items: RankingItem[] }>("/api/mobile/ranking", {
    query: params,
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export function getAdminCounts() {
  return request<{ ok: true; counts: AdminCounts }>("/api/mobile/admin/counts");
}

export function getAdminUsers() {
  return request<{ ok: true; users: AdminUser[] }>("/api/mobile/admin/users");
}

export function updateAdminUser(
  accountId: string,
  input: { isAdmin?: boolean; activation?: boolean }
) {
  return request<{ ok: true }>(`/api/mobile/admin/users/${accountId}`, {
    method: "PATCH",
    body: input,
  });
}

export function adminProxyCheckout(accountId: string, input: CheckoutInput) {
  return request<{ ok: true }>(`/api/mobile/admin/users/${accountId}/checkout`, {
    method: "POST",
    body: input,
  });
}

export function getAdminCheckouts(params: {
  from: string;
  to: string;
  offset?: number;
  limit?: number;
}) {
  return request<{ ok: true; items: RecentCheckout[]; hasMore: boolean }>(
    "/api/mobile/admin/checkouts",
    { query: params }
  );
}

export function updateAdminCheckout(id: string, input: MeetingUpdate) {
  return request<{ ok: true }>(`/api/mobile/admin/checkouts/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteAdminCheckout(id: string) {
  return request<{ ok: true }>(`/api/mobile/admin/checkouts/${id}`, {
    method: "DELETE",
  });
}

// ---------------------------------------------------------------------------
// Push notifications
// ---------------------------------------------------------------------------

export function registerPushToken(input: { token: string; platform: "ios" | "android" }) {
  return request<{ ok: true }>("/api/mobile/push/register", {
    method: "POST",
    body: input,
  });
}

export function unregisterPushToken(token?: string) {
  return request<{ ok: true }>("/api/mobile/push/register", {
    method: "DELETE",
    body: token ? { token } : undefined,
  });
}

export function getPushStatus() {
  return request<{ ok: true; registered: boolean }>("/api/mobile/push/status");
}

export function adminSendTestPush() {
  return request<{ ok: true }>("/api/mobile/admin/push/test", {
    method: "POST",
  });
}

export type AdminPushStatusItem = {
  accountId: string;
  name: string;
  hasSub: boolean;
};

export function getAdminPushStatus() {
  return request<{ ok: true; admins: AdminPushStatusItem[] }>("/api/mobile/admin/push/status");
}
