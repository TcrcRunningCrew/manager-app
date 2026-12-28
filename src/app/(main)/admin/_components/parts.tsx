import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Metric } from "@/lib/domain/admin/dashboard";

export function Panel({
  title,
  href,
  className,
  children,
}: {
  title: string;
  href?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("rounded-tcrc-xl border border-tcrc-border-subtle bg-tcrc-bg-surface p-4 lg:p-5", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-tcrc-title3">{title}</h2>
        {href && (
          <Link
            href={href}
            aria-label={`${title} 자세히 보기`}
            className="-my-2 -mr-2 flex h-9 items-center gap-1 px-2 text-tcrc-caption text-tcrc-text-secondary active:opacity-60"
          >
            보기 <ArrowUpRight size={13} aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tcrc-bg-muted text-tcrc-caption font-semibold text-tcrc-text-secondary"
    >
      {name.slice(0, 1)}
    </span>
  );
}

/** 증감은 색만으로 알리지 않고 화살표와 부호 있는 말로 함께 보여 준다. */
export function Delta({ value, unit }: { value: number; unit: string }) {
  if (value === 0) return <span className="text-tcrc-text-secondary">그대로</span>;
  const up = value > 0;
  return (
    <span className={cn("font-semibold tabular-nums", up ? "text-tcrc-status-success" : "text-tcrc-status-error")}>
      <span aria-hidden>{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? "늘었어요 " : "줄었어요 "}</span>
      {Math.abs(value)}
      {unit}
    </span>
  );
}

export function MetricDelta({ metric }: { metric: Metric }) {
  if (metric.changePct === null) return <>지난달 기록이 없어요</>;
  if (metric.changePct === 0) return <>지난달과 같아요</>;
  return (
    <>
      <Delta value={metric.changePct} unit="%" /> 지난달보다
    </>
  );
}

export type Segment = { label: string; value: number; unit: string; tone: 1 | 2 | 3 };

const TONES = { 1: "bg-tcrc-ramp-1", 2: "bg-tcrc-ramp-2", 3: "bg-tcrc-ramp-3" } as const;

/** 전체를 나눈 띠. 값은 아래 범례에 모두 글로 적는다. */
export function SegmentBar({ segments }: { segments: Segment[] }) {
  const shown = segments.filter((s) => s.value > 0);
  return (
    <div
      role="img"
      aria-label={segments.map((s) => `${s.label} ${s.value}${s.unit}`).join(", ")}
      className="flex h-2 gap-[2px]"
    >
      {shown.length === 0 && <span className="h-full flex-1 rounded-full bg-tcrc-bg-muted" />}
      {shown.map((s) => (
        <span
          key={s.label}
          title={`${s.label} ${s.value}${s.unit}`}
          style={{ flexGrow: s.value }}
          className={cn("h-full min-w-2 basis-0 rounded-full", TONES[s.tone])}
        />
      ))}
    </div>
  );
}

export function SegmentDot({ tone }: { tone: 1 | 2 | 3 }) {
  return <span aria-hidden className={cn("inline-block h-2 w-2 shrink-0 rounded-full", TONES[tone])} />;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-tcrc-body text-tcrc-text-tertiary">{children}</p>;
}
