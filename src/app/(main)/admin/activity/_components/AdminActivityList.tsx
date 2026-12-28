"use client";

import { useState, useEffect, useRef, useCallback, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { RecentCheckout, CheckoutFilter } from "@/lib/domain/admin/queries";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { shortDate, weekdayKo } from "@/lib/time";
import { activityLabel, locationLabel } from "@/lib/domain/meeting/constants";
import { Avatar } from "../../_components/parts";
import { EditMeetingDialog } from "./EditMeetingDialog";
import { fetchMoreCheckoutsAction } from "../actions";

interface Props {
  initialItems: RecentCheckout[];
  initialHasMore: boolean;
  pageSize: number;
  initialFilter: CheckoutFilter;
}

export function AdminActivityList({
  initialItems,
  initialHasMore,
  pageSize,
  initialFilter,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<RecentCheckout[]>(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<RecentCheckout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filtering, startTransition] = useTransition();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // searchParams 또는 initial 데이터가 바뀌면 (라우터 변경) 동기화
  useEffect(() => {
    setItems(initialItems);
    setHasMore(initialHasMore);
    setError(null);
  }, [initialItems, initialHasMore]);

  const handleLoadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(null);
    const result = await fetchMoreCheckoutsAction({
      filter: initialFilter,
      offset: items.length,
      limit: pageSize,
    });
    if (result.ok) {
      // 중복 방지: _id 기준으로 dedupe
      setItems((prev) => {
        const ids = new Set(prev.map((p) => String(p._id)));
        const merged = [...prev];
        for (const it of result.items) {
          if (!ids.has(String(it._id))) merged.push(it);
        }
        return merged;
      });
      setHasMore(result.hasMore);
    } else {
      setError(result.message);
    }
    setLoading(false);
  }, [loading, hasMore, items.length, initialFilter, pageSize]);

  // IntersectionObserver로 sentinel 감지
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || error) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) handleLoadMore();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, error, handleLoadMore]);

  const applyFilter = (from: string, to: string) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    if (from) params.set("from", from);
    else params.delete("from");
    if (to) params.set("to", to);
    else params.delete("to");
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  const resetFilter = () => {
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  const fromValue = initialFilter.from ?? "";
  const toValue = initialFilter.to ?? "";
  const hasFilter = !!fromValue || !!toValue;

  const dateInput =
    "h-11 min-w-0 flex-1 bg-transparent px-1 text-[16px] text-tcrc-text-primary focus:outline-none";

  return (
    <>
      <div className="sticky top-[var(--admin-header-h)] z-10 -mt-4 bg-tcrc-bg-primary pb-3 pt-4">
        <div className="flex items-center gap-1 rounded-tcrc-lg border border-tcrc-line bg-tcrc-bg-surface px-2 focus-within:border-tcrc-accent md:max-w-md">
          <input
            type="date"
            aria-label="시작일"
            value={fromValue}
            max={toValue || undefined}
            onChange={(e) => applyFilter(e.target.value, toValue)}
            className={dateInput}
          />
          <span aria-hidden className="text-tcrc-text-tertiary">~</span>
          <input
            type="date"
            aria-label="종료일"
            value={toValue}
            min={fromValue || undefined}
            onChange={(e) => applyFilter(fromValue, e.target.value)}
            className={dateInput}
          />
          {hasFilter && (
            <button
              type="button"
              onClick={resetFilter}
              className="h-9 shrink-0 rounded-tcrc-md bg-tcrc-bg-muted px-3 text-tcrc-caption font-semibold active:opacity-60"
            >
              전체 보기
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-tcrc-body text-tcrc-text-tertiary">
          {hasFilter ? "이 기간에는 출석 기록이 없어요" : "첫 출석을 기다리고 있어요"}
        </p>
      ) : (
        <ul className={cn("grid gap-2 transition-opacity md:grid-cols-2", filtering && "opacity-50")}>
          {items.map((item) => (
            <li key={String(item._id)}>
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="flex w-full items-center gap-3 rounded-tcrc-xl border border-tcrc-border-subtle bg-tcrc-bg-surface p-4 text-left active:opacity-60"
              >
                <Avatar name={item.name ?? ""} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-tcrc-body font-semibold">
                    <span className="truncate">{item.name}</span>
                    <span className="shrink-0 font-normal text-tcrc-text-tertiary">{item.birthYear}년생</span>
                    {item.founder && (
                      <span className="shrink-0 rounded-tcrc-full bg-tcrc-bg-muted px-2 py-0.5 text-tcrc-label text-tcrc-accent">
                        개설자
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-tcrc-caption text-tcrc-text-tertiary">
                    {shortDate(item.meeting_date)} {weekdayKo(item.meeting_date)}
                    {item.meeting_time ? ` ${item.meeting_time}` : ""} · {locationLabel(item.location)} ·{" "}
                    {activityLabel(item.activation)}
                  </span>
                </span>
                <ChevronRight size={16} aria-hidden className="shrink-0 text-tcrc-text-tertiary" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {hasMore && !error && (
        <div ref={sentinelRef} role="status" className="py-4 text-center text-tcrc-caption text-tcrc-text-tertiary">
          더 불러오고 있어요
        </div>
      )}

      {error && (
        <div role="alert" className="mt-3 flex items-center justify-center gap-3 text-tcrc-body text-tcrc-text-secondary">
          {error}
          <button type="button" onClick={handleLoadMore} className="h-10 rounded-tcrc-md bg-tcrc-bg-muted px-3 font-semibold">
            다시 불러오기
          </button>
        </div>
      )}

      {editing && (
        <EditMeetingDialog
          checkout={editing}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
