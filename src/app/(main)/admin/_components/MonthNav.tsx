"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MonthNavProps {
  month: string;
  previousMonth: string;
  nextMonth: string | null;
}

export function MonthNav({ month, previousMonth, nextMonth }: MonthNavProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [year, m] = month.split("-");
  const go = (to: string) => startTransition(() => router.replace(`/admin?month=${to}`, { scroll: false }));
  const button =
    "flex h-10 w-10 items-center justify-center rounded-tcrc-full border border-tcrc-line text-tcrc-text-primary active:opacity-60 disabled:opacity-30";

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" aria-label="이전 달" className={button} disabled={pending} onClick={() => go(previousMonth)}>
        <ChevronLeft size={18} aria-hidden />
      </button>
      <p
        aria-live="polite"
        className={cn("min-w-[92px] text-center text-tcrc-body font-semibold transition-opacity", pending && "opacity-40")}
      >
        {year}년 {Number(m)}월
      </p>
      <button
        type="button"
        aria-label="다음 달"
        className={button}
        disabled={pending || !nextMonth}
        onClick={() => nextMonth && go(nextMonth)}
      >
        <ChevronRight size={18} aria-hidden />
      </button>
    </div>
  );
}
