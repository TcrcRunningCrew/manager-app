# Push Notification & PWA Setup

Complete this setup before deploying push notifications.

## 1. Generate VAPID Keys

```bash
node scripts/generate-vapid-keys.mjs
```

Copy the output into `.env.local`:

```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<paste here>
VAPID_PUBLIC_KEY=<paste here>
VAPID_PRIVATE_KEY=<paste here>
VAPID_SUBJECT=mailto:admin@tcrc.com
```

## 2. Supabase SQL (run once in Supabase Dashboard → SQL Editor)

```sql
-- 운영진 컬럼 추가
ALTER TABLE tcrc.user ADD COLUMN IF NOT EXISTS "isAdmin" BOOLEAN DEFAULT false;

-- 푸시 구독 테이블 생성
CREATE TABLE IF NOT EXISTS tcrc.push_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id TEXT NOT NULL,
  subscription JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(account_id)
);
```

## 3. 첫 운영진 지정 (Supabase SQL Editor)

```sql
-- 이메일로 운영진 지정
UPDATE tcrc.user SET "isAdmin" = true WHERE email = 'your-email@example.com';
```

## 4. 배포 환경변수 추가

Vercel 또는 서버 환경변수에 다음 4개 추가:
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT`

## 5. 동작 확인

1. 운영진 계정으로 접속 → 아래 탭에 **운영**이 보이는지 확인
2. 운영 → **알림**에서 `출석 알림`을 켜고 `나에게 시험 알림 보내기`
3. 다른 계정으로 출석 → 운영진에게 알림이 오는지, 누르면 그날 출석 기록이 열리는지 확인

알림은 계정마다 **마지막으로 켠 기기 한 대**로 가요(`push_subscriptions` 의 `UNIQUE(account_id)`).
iPhone은 홈 화면에 추가한 앱에서만 알림을 켤 수 있어요(iOS 16.4 이상).

## PWA 설치

- **Android/Chrome**: 홈화면 추가 배너 → 설치 버튼 탭
- **iOS Safari**: 공유 버튼 → "홈 화면에 추가"
