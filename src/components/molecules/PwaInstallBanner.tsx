"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { isIOS, isStandalone } from "@/lib/push/browser";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "pwa-banner-dismissed";

/** 탭바 바로 위에 놓인다. 화면을 덮지 않고 본문 영역을 그만큼 줄인다. */
export function PwaInstallBanner() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(DISMISSED_KEY)) return;
    setShowIosGuide(isIOS());

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!prompt && !showIosGuide) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setPrompt(null);
    setShowIosGuide(false);
  };

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    // 브라우저는 이 창을 한 번만 띄울 수 있게 한다.
    setPrompt(null);
  };

  return (
    <aside
      aria-label="앱 설치 안내"
      className="flex shrink-0 items-center gap-3 border-t border-tcrc-line bg-tcrc-bg-surface py-3 pl-[calc(16px+env(safe-area-inset-left))] pr-[calc(8px+env(safe-area-inset-right))]"
    >
      <div className="min-w-0 flex-1">
        <p className="text-tcrc-title3">홈 화면에 추가하기</p>
        <p className="mt-0.5 text-tcrc-caption text-tcrc-text-tertiary">
          {prompt ? "앱처럼 바로 열고 출석해요" : "공유 버튼을 누르고 ‘홈 화면에 추가’를 골라 주세요"}
        </p>
      </div>
      {prompt && (
        <button
          type="button"
          onClick={install}
          className="h-11 shrink-0 rounded-tcrc-lg bg-tcrc-accent px-4 text-tcrc-body font-bold text-tcrc-text-inverted active:opacity-70"
        >
          추가하기
        </button>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="안내 닫기"
        className="flex h-11 w-11 shrink-0 items-center justify-center text-tcrc-text-tertiary active:opacity-60"
      >
        <X size={20} aria-hidden />
      </button>
    </aside>
  );
}
