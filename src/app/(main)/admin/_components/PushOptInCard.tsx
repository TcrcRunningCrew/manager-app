"use client";

import { useState } from "react";
import { Bell, X } from "lucide-react";
import { usePush } from "@/lib/hooks/usePush";
import { PUSH_CARD_COOKIE } from "./pushCard";

/**
 * 알림을 아직 켜지 않은 운영진에게만 보인다. 닫으면 다시 나오지 않고, 알림 메뉴에서 켤 수 있다.
 * 보일지는 서버가 먼저 정한다. 나중에 끼어들면 읽던 화면이 아래로 밀린다.
 */
export function PushOptInCard() {
  const { state, busy, error, enable } = usePush();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !["loading", "off", "needs-install"].includes(state)) return null;

  return (
    <aside className="mb-3 flex items-center gap-3 rounded-tcrc-xl border border-tcrc-line bg-tcrc-bg-inset py-3 pl-4 pr-2">
      <Bell size={20} className="shrink-0 text-tcrc-accent" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-tcrc-body font-semibold">출석하면 바로 알려 드려요</p>
        <p className="text-tcrc-caption text-tcrc-text-tertiary">
          {error ??
            (state === "needs-install"
              ? "홈 화면에 추가한 앱에서 알림을 켤 수 있어요"
              : "알림 메뉴에서 언제든 끌 수 있어요")}
        </p>
      </div>
      {state !== "needs-install" && (
        <button
          type="button"
          disabled={busy || state === "loading"}
          onClick={enable}
          className="h-10 shrink-0 rounded-tcrc-lg bg-tcrc-accent px-3 text-tcrc-body font-bold text-tcrc-text-inverted active:opacity-70 disabled:opacity-50"
        >
          알림 켜기
        </button>
      )}
      <button
        type="button"
        aria-label="안내 닫기"
        onClick={() => {
          document.cookie = `${PUSH_CARD_COOKIE}=1; path=/admin; max-age=31536000; samesite=lax`;
          setDismissed(true);
        }}
        className="flex h-10 w-10 shrink-0 items-center justify-center text-tcrc-text-tertiary active:opacity-60"
      >
        <X size={18} aria-hidden />
      </button>
    </aside>
  );
}
