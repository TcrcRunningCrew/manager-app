"use client";

import { useCallback, useEffect, useState } from "react";
import { disablePush, enablePush, readPushState, type PushState } from "@/lib/push/browser";

export function usePush() {
  const [state, setState] = useState<PushState>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const refresh = () =>
      readPushState()
        .catch(() => "off" as const)
        .then((next) => alive && setState(next));
    void refresh();
    // 기기 설정에서 권한을 바꾸고 돌아왔을 때 바로 반영한다.
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const run = useCallback(async (action: () => Promise<PushState>) => {
    setBusy(true);
    setError(null);
    try {
      setState(await action());
    } catch (e) {
      console.error("[push]", e);
      setError("알림 설정을 바꾸지 못했어요. 잠깐 뒤에 다시 해 주세요.");
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    state,
    busy,
    error,
    enable: useCallback(() => run(enablePush), [run]),
    disable: useCallback(() => run(disablePush), [run]),
  };
}
