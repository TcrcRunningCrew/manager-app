/**
 * Local admin types mirroring the web BFF domain shapes
 * (src/lib/domain/admin/queries.ts) and src/app/(main)/admin/**.
 * mobile/src/lib/api.ts intentionally types these responses loosely
 * (Record<string, unknown>) so we re-declare the concrete shapes here
 * and cast at the call sites instead of touching the shared client.
 */

export type AdminCounts = {
  usersActive: number;
  usersTotal: number;
  recentMeetings30d: number;
  meetingsToday: number;
  adminsTotal: number;
  adminsSubscribed: number;
};

export type AdminUser = {
  accountId: string;
  name: string;
  email: string;
  birthYear: string;
  activation: boolean;
  isAdmin: boolean;
};

export type RecentCheckout = {
  _id: string | number;
  accountId: string;
  name: string;
  birthYear: string;
  meeting_date: string;
  meeting_time: string | null;
  activation: string;
  location: string;
  founder: boolean;
};

export type MeetingUpdate = {
  meeting_date?: string;
  meeting_time?: string | null;
  activation?: string;
  location?: string;
  founder?: boolean;
};

export const ACTIVITY_OPTIONS = [
  { value: "1", label: "러닝" },
  { value: "2", label: "등산" },
  { value: "3", label: "자전거" },
  { value: "4", label: "기타" },
] as const;

export const LOCATION_OPTIONS = [
  { value: "1", label: "태평_탄천" },
  { value: "2", label: "서현_황새울공원" },
  { value: "3", label: "야탑_탄천종합운동장" },
  { value: "4", label: "모란_성남종합운동장" },
  { value: "5", label: "위례" },
  { value: "6", label: "정자" },
  { value: "7", label: "판교" },
  { value: "8", label: "그 외" },
] as const;

export const ACTIVATION_MAP: Record<string, string> = Object.fromEntries(
  ACTIVITY_OPTIONS.map((o) => [o.value, o.label])
);

export const LOCATION_MAP: Record<string, string> = Object.fromEntries(
  LOCATION_OPTIONS.map((o) => [o.value, o.label])
);

export const ACTIVITY_EMOJI: Record<string, string> = {
  "1": "🏃",
  "2": "🏔️",
  "3": "🚴",
  "4": "💪",
};
