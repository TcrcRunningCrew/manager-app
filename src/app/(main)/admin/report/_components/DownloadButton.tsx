"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog";
import { isIOS, isStandalone } from "@/lib/push/browser";

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function DownloadButton({ range, disabled }: { range: { from: string; to: string }; disabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const download = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/export?from=${range.from}&to=${range.to}`);
      if (!res.ok) throw new Error(`export ${res.status}`);
      const name = `TCRC_출석_${range.from}_${range.to}.xlsx`;
      const file = new File([await res.blob()], name, { type: XLSX_TYPE });

      // iOS 홈 화면 앱은 파일 내려받기를 지원하지 않아 공유 창으로 저장한다.
      if (isIOS() && isStandalone() && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // 공유 창을 그냥 닫은 경우
      console.error("[report] download failed", e);
      setMessage("파일을 만들지 못했어요. 잠깐 뒤에 다시 해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={download}
        disabled={busy || disabled}
        aria-busy={busy}
        className="flex h-10 shrink-0 items-center gap-2 rounded-tcrc-lg bg-tcrc-accent px-3 text-tcrc-body font-bold text-tcrc-text-inverted active:opacity-70 disabled:opacity-40"
      >
        <Download size={16} aria-hidden />
        {busy ? "만드는 중" : "엑셀로 받기"}
      </button>
      <ConfirmDialog isOpen={message !== ""} onClose={() => setMessage("")} message={message} />
    </>
  );
}
