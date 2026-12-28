"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface TopBarProps {
  title: string;
  subtitle?: string;
  accent?: string;
  textColor?: string;
  showBack?: boolean;
  className?: string;
}

export function TopBar({
  title,
  subtitle,
  accent = "var(--tcrc-accent)",
  textColor = "var(--tcrc-text-inverted)",
  showBack = true,
  className,
}: TopBarProps) {
  const router = useRouter();
  // 알림이나 바로가기로 바로 들어오면 돌아갈 기록이 없으므로 홈으로 보낸다.
  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));

  return (
    <div
      className={cn("sticky top-0 z-40", className)}
      style={{
        background: accent,
        color: textColor,
        padding:
          "calc(20px + env(safe-area-inset-top)) calc(20px + env(safe-area-inset-right)) 22px calc(20px + env(safe-area-inset-left))",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <p className="t-display" style={{ fontSize: 26 }}>{title}</p>
        {subtitle && (
          <h1 style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.01em" }}>
            {subtitle}
          </h1>
        )}
      </div>
      {showBack && (
        <button
          onClick={goBack}
          aria-label="뒤로"
          className="ios-button"
          style={{
            width: 44,
            height: 44,
            borderRadius: 999,
            border: 0,
            background: "rgba(0,0,0,0.12)",
            color: textColor,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12h14M5 12l5-5M5 12l5 5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
