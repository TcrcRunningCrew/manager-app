"use client";

import { useEffect } from "react";

export default function MainError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error("[page]", error), [error]);

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-tcrc-title2">화면을 불러오지 못했어요</h1>
      <p className="text-tcrc-body text-tcrc-text-secondary">연결이 잠시 끊겼을 수 있어요. 다시 불러와 주세요.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-3">
        다시 불러오기
      </button>
    </div>
  );
}
