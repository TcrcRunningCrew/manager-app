# T.C.R.C Manager

러닝크루 T.C.R.C 의 출석 · 랭킹 · 운영 앱. Next.js 14(App Router) PWA 이고, `mobile/` 의 Expo 앱이 `src/app/api/mobile` 을 함께 쓴다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npx vitest run     # 테스트
npm run lint
npm run build
```

`.env.local` 에 `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, 카카오 로그인 키, Supabase 주소와 키, VAPID 키가 있어야 한다. 서버는 `SUPABASE_SERVICE_ROLE_KEY` 를 쓰고, 없으면 anon 키로 동작한다.

## 운영 화면 (`user.isAdmin = true`)

| 경로 | 하는 일 |
|---|---|
| `/admin` | 월별 개요. 이번 달은 지난달 같은 날짜까지와 비교 |
| `/admin/activity` | 출석 기록 찾기 · 고치기 · 지우기 |
| `/admin/users` | 크루원 찾기, 운영진 · 활성 전환, 대신 출석 |
| `/admin/report` | 최대 1년 조회, 엑셀(xlsx) 내려받기 |
| `/admin/push` | 출석 알림 켜기 · 시험 알림 |

모임은 따로 저장하지 않는다. **같은 날 · 장소 · 운동**의 출석을 한 모임으로 묶어 센다(`src/lib/domain/admin/dashboard.ts`).

## 문서

- 개발 규칙: [CLAUDE.md](CLAUDE.md)
- 푸시 알림 · PWA 설정: [SETUP_PUSH.md](SETUP_PUSH.md)
- 모바일 API: [docs/mobile-api.md](docs/mobile-api.md)

## 참고

http://localhost:3000/api/auth/signin
https://velog.io/@leejpsd/NextAuth.js-%EB%A5%BC-%EC%9D%B4%EC%9A%A9%ED%95%9C-%EC%9E%90%EC%B2%B4-%EB%A1%9C%EA%B7%B8%EC%9D%B8-%EA%B5%AC%ED%98%84
