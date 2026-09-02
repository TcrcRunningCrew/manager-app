# TCRC Mobile API Contract (v1)

Backend: Next.js App Router routes under `src/app/api/mobile/**`.
Client: Expo app in `mobile/` (see `mobile/README.md`).

All responses are JSON. Errors use `{ ok: false, error: string, message: string }` with proper HTTP status
(400 validation, 401 unauthenticated, 403 forbidden, 409 conflict, 500 server). Success responses are `{ ok: true, ... }`.

## Auth

Mobile JWT: HS256 signed with `NEXTAUTH_SECRET`, `jose` library. Claims: `sub` = kakao providerAccountId (= `user.accountId`),
`name`, `email`, `birthYear` (string, "" if not registered), `iat`, `exp` (30 days). Sent as `Authorization: Bearer <token>`.
Helper: `src/lib/auth/mobile-session.ts` → `signMobileToken(payload)`, `getMobileSession(req): Promise<MobileSession | null>`,
`requireMobileSession(req)` (throws 401 response), `requireMobileAdmin(req)` (401/403; uses `isAdminUser`).

### POST /api/mobile/auth/kakao
Body: `{ code: string, redirectUri: string }` — Kakao OAuth authorization code from the app.
Server exchanges the code at `https://kauth.kakao.com/oauth/token` (grant_type=authorization_code, client_id=KAKAO_CLIENT_ID,
client_secret=KAKAO_CLIENT_SECRET, redirect_uri, code), then calls `https://kapi.kakao.com/v2/user/me`.
`providerAccountId` = `String(me.id)`. Email from `me.kakao_account.email`, nickname from `me.kakao_account.profile.nickname`.
Same rules as web `signIn` callback (`src/lib/auth/options.ts`): existing user → overwrite name/email/birthYear from DB;
new user without email → 400 `error: "email_required"`.
Response: `{ ok: true, token: string, user: MobileUser }`

```ts
type MobileUser = {
  id: string;          // accountId
  name: string;
  email: string;
  birthYear: string;   // "" when not registered
  isRegistered: boolean; // birthYear !== "" && name !== ""
  isAdmin: boolean;
};
```

### GET /api/mobile/me  (auth)
Response: `{ ok: true, user: MobileUser, monthlyParticipation: number, monthlyFounder: number }`
(counts from `getUserMonthlyCounts` for current KST month, same as `src/app/(main)/page.tsx`).

### POST /api/mobile/signup  (auth)
Body: `{ name: string, birthYear: string, email: string }` — same validation + behaviour as `signupAction`
(`src/app/(auth)/signup/actions.ts`). Response: `{ ok: true, token: string, user: MobileUser }` (new token with updated claims).
Failure: 400 with `error` = the action's `reason` value.

## Checkout

### POST /api/mobile/checkout  (auth)
Body: `{ participationDate: "YYYY-MM-DD", participationTime: "HH:mm", activation: "1"|"2"|"3"|"4", location: "1".."8", isFounder: boolean }`
Same logic as `checkoutAction` (`src/app/(main)/checkout/actions.ts`) including discord + admin push + cache revalidate.
Response: `{ ok: true, message: string, rankingData: CheckoutRankingData }`; failure `{ ok:false, message }` 400/409.

### GET /api/mobile/checkout/qr  (auth)
Response: `{ ok: true, payload: string }` — `JSON.stringify({ id, name, email })` (same as web checkout-qr page).

## Ranking

### GET /api/mobile/ranking?type=overall|participation|founder&month=YYYY-MM  (auth)
Response: `{ ok: true, month: string, items: { name: string, birthYear: number, score: number }[] }`
Reuse `fetchOverallRanking` etc. logic (`src/app/(main)/ranking/actions.ts`) — extract into `src/lib/services/ranking.ts`.

## Admin (auth + admin)

### GET /api/mobile/admin/counts
`{ ok: true, counts: AdminCounts }` (`getAdminCounts`).

### GET /api/mobile/admin/users
`{ ok: true, users: AdminUser[] }` (`getAllUsers`).

### PATCH /api/mobile/admin/users/[accountId]
Body: `{ isAdmin?: boolean, activation?: boolean }` → `setUserAdminStatus` / `setUserActivation`. `{ ok: true }`.

### POST /api/mobile/admin/users/[accountId]/checkout
Body: same as checkout minus auth (proxy checkout for that user) → same logic as `proxyCheckoutAction`. `{ ok: true }`.

### GET /api/mobile/admin/checkouts?from=YYYY-MM-DD&to=YYYY-MM-DD&offset=0&limit=30
`{ ok: true, items: RecentCheckout[], hasMore: boolean }` (`getCheckoutsPage`, limit clamped 1..100).

### PATCH /api/mobile/admin/checkouts/[id]
Body: `MeetingUpdate` (same validation as `updateMeetingAction`). `{ ok: true }`.

### DELETE /api/mobile/admin/checkouts/[id]
`{ ok: true }` (`deleteMeetingAction` logic).

## Shared services layer (backend refactor)

To avoid duplicating orchestration between Server Actions and API routes, move the action bodies into
`src/lib/services/{checkout,signup,ranking,admin}.ts` as plain async functions taking `accountId` (and `adminId`) explicitly.
Server Actions and API routes both call the service. Services may import from `next/cache` (revalidateTag) and `@/lib/*`
but never from `next-auth` or `next/headers`. Existing tests must keep passing.

## Out of scope (v1) — superseded by v1.1 below
Push notifications (web-push ≠ native push; later via expo-notifications + Expo push tokens).

## Push notifications (v1.1, native)

Native devices register an **Expo push token** (expo-notifications). Server sends via Expo Push API (`expo-server-sdk`).
Web-push (VAPID) stays as is; `sendPushToAdmins` fans out to BOTH web subscriptions and Expo tokens of admin users.

### DB table (schema `tcrc`) — run manually in Supabase SQL editor
```sql
create table if not exists tcrc.expo_push_tokens (
  token       text primary key,
  account_id  text not null,
  platform    text not null check (platform in ('ios','android')),
  updated_at  timestamptz not null default now()
);
create index if not exists expo_push_tokens_account_idx on tcrc.expo_push_tokens(account_id);
```
Domain module: `src/lib/domain/push/expoTokens.ts` → `upsertExpoToken(accountId, token, platform)`, `deleteExpoToken(token)`,
`deleteExpoTokensByAccount(accountId)`, `getAdminExpoTokens(): Promise<{account_id, token}[]>`, `hasExpoToken(accountId)`.
If the table is missing, log once and return empty/no-op (never crash checkout).
Invalid tokens reported by Expo (`DeviceNotRegistered`) must be deleted.

### POST /api/mobile/push/register  (auth)
Body: `{ token: string /* ExponentPushToken[...] */, platform: "ios"|"android" }` → upsert (token re-bound to current account). `{ ok: true }`.

### DELETE /api/mobile/push/register  (auth)
Body: `{ token?: string }` — delete that token, or all tokens of the account if omitted. `{ ok: true }`.

### GET /api/mobile/push/status  (auth)
`{ ok: true, registered: boolean }` — whether the account has ≥1 Expo token.

### POST /api/mobile/admin/push/test  (auth + admin)
Sends a test notification to all admins (same as web `sendTestPushAction`). `{ ok: true }`.

### GET /api/mobile/admin/push/status  (auth + admin)
`{ ok: true, admins: { accountId, name, hasSub: boolean }[] }` — hasSub = web sub OR expo token (extend `getAdminPushStatus`).

Notification payload → Expo message: `{ to, title, body, sound: "default", data: { url } }`.
App handles tap: `data.url` maps to a route (`/admin/activity` etc.); unknown → home.
