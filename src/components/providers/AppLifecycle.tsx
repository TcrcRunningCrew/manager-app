"use client";

import { useEffect } from "react";

/** 서비스 워커를 등록하고, 앱을 열면 아이콘에 붙은 알림 표시를 지운다. */
export function AppLifecycle() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((e) => console.error("[sw] register failed", e));
    }
    const clearBadge = () => {
      if (document.visibilityState === "visible" && "clearAppBadge" in navigator) {
        void navigator.clearAppBadge().catch(() => {});
      }
    };
    clearBadge();
    document.addEventListener("visibilitychange", clearBadge);
    return () => document.removeEventListener("visibilitychange", clearBadge);
  }, []);

  return null;
}
