"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type Range = { from: string; to: string };

interface RangeFormProps {
  range: Range;
  presets: (Range & { label: string })[];
  max: string;
  error: string | null;
}

export function RangeForm({ range, presets, max, error }: RangeFormProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(range);
  const [pending, startTransition] = useTransition();
  const show = (r: Range) =>
    startTransition(() => router.replace(`/admin/report?from=${r.from}&to=${r.to}`, { scroll: false }));
  const input =
    "h-11 w-full min-w-0 rounded-tcrc-lg border border-tcrc-line bg-tcrc-bg-inset px-3 text-[16px] text-tcrc-text-primary focus:border-tcrc-accent focus:outline-none";

  return (
    <div className={cn("mb-4 transition-opacity", pending && "opacity-50")}>
      <div className="mb-3 flex gap-2">
        {presets.map((p) => {
          const active = p.from === range.from && p.to === range.to;
          return (
            <button
              key={p.label}
              type="button"
              aria-pressed={active}
              disabled={pending}
              onClick={() => show(p)}
              className={cn(
                "h-10 flex-1 rounded-tcrc-full border text-tcrc-body transition-colors active:opacity-60 sm:flex-none sm:px-5",
                active
                  ? "border-transparent bg-tcrc-text-primary font-semibold text-tcrc-text-inverted"
                  : "border-tcrc-line text-tcrc-text-secondary",
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <form
        className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
        onSubmit={(e) => {
          e.preventDefault();
          show(draft);
        }}
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <input
            type="date"
            aria-label="시작일"
            required
            max={max}
            value={draft.from}
            onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
            className={input}
          />
          <span aria-hidden className="text-tcrc-text-tertiary">
            ~
          </span>
          <input
            type="date"
            aria-label="종료일"
            required
            max={max}
            value={draft.to}
            onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
            className={input}
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-tcrc-lg bg-tcrc-bg-muted px-5 text-tcrc-body font-semibold active:opacity-60 sm:w-auto"
        >
          {pending ? "불러오고 있어요" : "조회하기"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-tcrc-body text-tcrc-status-error">
          {error}
        </p>
      )}
    </div>
  );
}
