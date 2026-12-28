// T.C.R.C Service Worker
const CACHE_NAME = "tcrc-v2";
const OFFLINE_URL = "/offline.html";

// 화면(HTML)은 로그인 정보가 담겨 있어 저장하지 않는다. 연결이 끊기면 안내 화면만 보여 준다.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll([OFFLINE_URL]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)));
  }
});

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: "T.C.R.C", body: event.data.text() };
  }

  // tag 를 고정하면 여러 명이 연달아 출석할 때 마지막 알림만 남는다. 그래서 붙이지 않는다.
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || "T.C.R.C", {
        body: data.body,
        icon: "/api/icons/192",
        badge: "/api/icons/badge",
        data: { url: data.url || "/" },
      }),
      self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : undefined,
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin);
  // 알림으로는 우리 앱 안의 화면만 연다.
  const url = target.origin === self.location.origin ? target.href : self.location.origin;

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((c) => c.visibilityState === "visible") || windows[0];
      if (!open) return self.clients.openWindow(url);
      try {
        const focused = await open.focus();
        if (focused.url !== url) await focused.navigate(url);
      } catch {
        // 이 워커가 아직 제어하지 않는 창은 이동시킬 수 없다.
        await self.clients.openWindow(url);
      }
    })()
  );
});

// 브라우저가 구독을 새로 발급하면 서버에도 알려야 알림이 끊기지 않는다.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const options = event.oldSubscription?.options;
      const subscription =
        event.newSubscription || (options && (await self.registration.pushManager.subscribe(options)));
      if (!subscription) return;
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription }),
      });
    })()
  );
});
