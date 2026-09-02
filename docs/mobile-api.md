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

## Out of scope (v1)
Push notifications (web-push ≠ native push; later via expo-notifications + Expo push tokens).
