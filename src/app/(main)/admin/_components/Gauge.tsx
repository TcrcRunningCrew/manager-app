/** 반원 게이지. 100%를 넘으면 호는 가득 채우고 숫자는 그대로 보여 준다. */
export function Gauge({ pct, label }: { pct: number; label: string }) {
  const filled = Math.min(Math.max(pct, 0), 100);
  const arc = "M 12 76 A 64 64 0 0 1 140 76";
  return (
    <div role="img" aria-label={`${label} ${pct}%`} className="relative mx-auto w-full max-w-[190px]">
      <svg viewBox="0 0 152 88" className="block w-full" aria-hidden>
        <path d={arc} pathLength={100} fill="none" stroke="var(--tcrc-bg-muted)" strokeWidth={12} strokeLinecap="round" />
        {filled > 0 && (
          <path
            d={arc}
            pathLength={100}
            fill="none"
            stroke="var(--tcrc-ramp-1)"
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={`${filled} 200`}
          />
        )}
      </svg>
      <div aria-hidden className="absolute inset-x-0 bottom-0 text-center">
        <div className="text-tcrc-title1">{pct}%</div>
        <div className="text-tcrc-caption text-tcrc-text-tertiary">{label}</div>
      </div>
    </div>
  );
}
