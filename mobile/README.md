# TCRC Mobile (Expo)

React Native app (Expo SDK 57, TypeScript, expo-router) that replaces the T.C.R.C web UI.
It talks to the Next.js BFF's mobile API routes described in `../docs/mobile-api.md`.

## Run

```bash
cd mobile
cp .env.example .env
npm install   # already run once during scaffold
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with Expo Go.

## Environment variables

Create `mobile/.env` (or `.env.local`) from `.env.example`:

- `EXPO_PUBLIC_API_URL` — base URL of the deployed Next.js app (e.g. `https://tcrc.example.com`).
  All requests go to `${EXPO_PUBLIC_API_URL}/api/mobile/**`.
- `EXPO_PUBLIC_KAKAO_REST_KEY` — the Kakao "REST API key" from the Kakao Developers console.
  Used client-side only to start the OAuth authorize step; the client secret stays server-side.

Expo inlines `EXPO_PUBLIC_*` vars at build time, so restart `expo start` after changing them.

## Kakao Developer Console setup

1. Open your app at https://developers.kakao.com/console/app.
2. **제품 설정 → 카카오 로그인**: turn it on.
3. **Redirect URI**: add the URI printed by `expo-auth-session`'s `makeRedirectUri({ scheme: "tcrc" })`.
   - In a standalone/dev-client build this is `tcrc://` (scheme from `app.json`, matches `com.tcrc.manager`).
   - In Expo Go during local development it will instead be an `exp://` / `https://auth.expo.io/...` proxy
     URL — check the console log from `signInWithKakao()` and register that value too while developing
     with Expo Go.
4. **동의항목 (Consent items)**: request the `account_email` scope (이메일) — the backend rejects
   sign-in with `email_required` if a new user has no email.
5. Copy the app's **REST API 키** into `EXPO_PUBLIC_KAKAO_REST_KEY`. The **Client Secret** is only
   used server-side (`KAKAO_CLIENT_SECRET` in the Next.js app), never in this Expo app.

## Push notifications

Native push uses `expo-notifications` + Expo's push service (server sends via `expo-server-sdk`).
Requires a **dev build** — Expo Go does not support remote push notifications on Android since
SDK 53, and iOS Expo Go push is also unsupported. Build a dev client with `eas build --profile
development` (or `npx expo run:ios` / `run:android` locally) before testing push.

### EAS projectId setup

`Notifications.getExpoPushTokenAsync()` requires `Constants.expoConfig?.extra?.eas?.projectId`.
Set it up once per project:

```bash
npx eas init
```

This writes `extra.eas.projectId` into `app.json` (or `eas.json`) automatically. If it's missing,
`registerForPushNotificationsAsync()` logs a warning and returns `null` instead of crashing — the
app still works, it just can't register for push until a projectId is configured.

### Backend setup (Supabase SQL)

The backend stores Expo push tokens in a `tcrc.expo_push_tokens` table. Run this once in the
Supabase SQL editor (see `../docs/mobile-api.md` for the full contract):

```sql
create table if not exists tcrc.expo_push_tokens (
  token       text primary key,
  account_id  text not null,
  platform    text not null check (platform in ('ios','android')),
  updated_at  timestamptz not null default now()
);
create index if not exists expo_push_tokens_account_idx on tcrc.expo_push_tokens(account_id);
```

### Client pieces

- `src/lib/push.ts` — `registerForPushNotificationsAsync()`: physical-device check, permission
  request, Android notification channel, Expo push token fetch, POST to the backend (skips
  re-posting an unchanged token).
- `src/lib/usePushNotifications.tsx` — hook mounted in `app/_layout.tsx` (only once
  `user?.isRegistered`); registers once per session and routes notification taps via
  `expo-router`, including cold start (`getLastNotificationResponseAsync`).
- `app/admin/push.tsx` — admin screen: this device's registration status, a button to enable
  push, a test-send button, and the admin subscription list.
- On sign-out, `src/lib/auth.tsx` best-effort unregisters this device's token.

## Structure

```
app/                     expo-router routes
  _layout.tsx             providers (QueryClient, AuthProvider, SafeArea), auth redirect logic
  login.tsx                카카오 로그인
  signup.tsx                회원가입
  (tabs)/_layout.tsx       홈 / 출석 / 랭킹 (+ 관리자 for admins) tab bar
  (tabs)/index.tsx         홈 (placeholder)
  (tabs)/checkout.tsx      출석 (placeholder)
  (tabs)/ranking.tsx       랭킹 (placeholder)
  (tabs)/admin.tsx         관리자 (placeholder)
  admin/push.tsx           관리자 알림 설정 (registration status, test send, admin subscription list)
src/
  theme/tokens.ts          colors/spacing/radius/typography ported from src/styles/globals.css
  components/atoms/        Button, Card, InputField, SelectField, StatTile
  components/organisms/    PageHeader
  lib/api.ts               typed fetch client for every /api/mobile/** endpoint (see docs/mobile-api.md)
  lib/auth.tsx             AuthProvider / useAuth() — token in SecureStore, Kakao OAuth via expo-auth-session
  lib/push.ts              registerForPushNotificationsAsync(), token storage helpers
  lib/usePushNotifications.tsx  hook wiring registration + tap-to-navigate routing
```

## Verify

```bash
npx tsc --noEmit
npx expo-doctor   # 1 known non-blocking warning: outer repo's Next.js app (one dir up) has its own
                   # react@18.3.1 in ../node_modules, unrelated to this Expo project's own react@19 copy
```
