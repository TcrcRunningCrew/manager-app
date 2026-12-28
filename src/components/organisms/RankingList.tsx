"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";
import { Temporal } from "temporal-polyfill";
import { currentYearMonthKST, formatYM, addMonths } from "@/lib/time";
import { MonthSelector } from "@/components/molecules/MonthSelector";

interface RankingUser {
  name: string;
  birthYear: number;
  score: number;
}

interface RankingListProps {
  bgColor?: string;
  scoreLabel: string;
  fetchRanking: (month: string) => Promise<RankingUser[]>;
  /** RSC 가 첫 진입 월의 데이터를 서버에서 prefetch 해 hydrate 하기 위한 초기 값 */
  initialUsers?: RankingUser[];
  /** initialUsers 가 어느 월에 해당하는지 (formatYM 문자열). 같은 월에 한정해 첫 fetch 를 스킵 */
  initialMonth?: string;
}

export function RankingList({
  bgColor = "bg-tcrc-accent-yellow",
  scoreLabel,
  fetchRanking,
  initialUsers,
  initialMonth,
}: RankingListProps) {
  const { data: session, status } = useSession();
  const [currentMonth, setCurrentMonth] = useState<Temporal.PlainYearMonth>(
    currentYearMonthKST(),
  );
  const [users, setUsers] = useState<RankingUser[]>(initialUsers ?? []);
  const [animKey, setAnimKey] = useState(0);
  const [loadState, setLoadState] = useState<"ready" | "loading" | "failed">(initialUsers ? "ready" : "loading");
  const [attempt, setAttempt] = useState(0);

  const changeMonth = useCallback((increment: number) => {
    setCurrentMonth((prev) => addMonths(prev, increment));
  }, []);

  useEffect(() => {
    const monthStr = formatYM(currentMonth);
    // 서버가 미리 읽어 준 달은 다시 부르지 않는다. 다른 달을 보다 돌아왔을 때도 그 값을 쓴다.
    if (initialMonth && initialUsers && monthStr === initialMonth) {
      setUsers(initialUsers);
      setLoadState("ready");
      return;
    }
    // 달을 빠르게 넘기면 늦게 온 이전 달 응답이 화면을 덮을 수 있어 무시한다.
    let current = true;
    setUsers([]);
    setLoadState("loading");
    fetchRanking(monthStr)
      .then((data) => {
        if (!current) return;
        setUsers(data);
        setLoadState("ready");
        setAnimKey((k) => k + 1);
      })
      .catch((e) => {
        console.error("[ranking] fetch failed", e);
        if (current) setLoadState("failed");
      });
    return () => {
      current = false;
    };
  }, [currentMonth, fetchRanking, initialMonth, initialUsers, attempt]);

  const me = status === "authenticated" ? session?.user : undefined;
  // 이름이 같은 크루원이 있을 수 있어 년생까지 맞춰 본다.
  const isMe = useCallback(
    (u: RankingUser) =>
      !!me?.name && u.name === me.name && (!me.birthYear || String(u.birthYear) === String(me.birthYear)),
    [me?.name, me?.birthYear],
  );
  const userRanking = useMemo(() => {
    const idx = users.findIndex(isMe);
    return idx === -1 ? undefined : idx + 1;
  }, [isMe, users]);

  const accentColor = bgColor.includes("yellow")
    ? "var(--tcrc-accent-yellow)"
    : bgColor.includes("blue")
    ? "var(--tcrc-accent-blue)"
    : "var(--tcrc-accent)";

  const accentTextColor = bgColor.includes("yellow") ? "#231A00" : "#fff";

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>

      {/* ── Fixed area: month selector + my rank + table header ── */}
      <div style={{ flexShrink: 0, background: "var(--tcrc-bg-primary)", zIndex: 1 }}>
        <MonthSelector
          currentMonth={currentMonth}
          changeMonth={changeMonth}
          isLatest={formatYM(currentMonth) >= formatYM(currentYearMonthKST())}
        />

        {/* My rank banner */}
        <div style={{ padding: "0 16px 10px" }}>
          <div
            style={{
              background: accentColor,
              color: accentTextColor,
              borderRadius: "var(--card-radius)",
              padding: "16px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 16 }}>나의 랭킹</div>
            <div style={{ fontWeight: 700, fontSize: 15, opacity: 0.82 }}>
              {userRanking != null
                ? `${userRanking}위 / ${users.length}명`
                : "랭킹없음"}
            </div>
          </div>
        </div>

        {/* Table header — top of card, rounded top corners */}
        <div style={{ padding: "0 16px" }}>
          <div
            style={{
              background: "var(--tcrc-bg-surface)",
              borderRadius: "var(--card-radius) var(--card-radius) 0 0",
              border: "1px solid var(--tcrc-line-soft)",
              borderBottom: "1px solid var(--tcrc-line)",
              display: "grid",
              gridTemplateColumns: "44px 1fr 80px",
              padding: "10px 16px",
            }}
          >
            <div className="t-xs">순위</div>
            <div className="t-xs">이름 (년생)</div>
            <div className="t-xs" style={{ textAlign: "right" }}>{scoreLabel}</div>
          </div>
        </div>
      </div>

      {/* ── Scrollable rows ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 32px", overscrollBehavior: "contain" }}>
        <div
          role="list"
          style={{
            background: "var(--tcrc-bg-surface)",
            borderRadius: "0 0 var(--card-radius) var(--card-radius)",
            border: "1px solid var(--tcrc-line-soft)",
            borderTop: "none",
          }}
        >
          {users.map((user, index) => {
            const rank = index + 1;
            const medal = rank <= 3;
            const mine = isMe(user);
            return (
              <div
                role="listitem"
                key={`${animKey}-${user.name}-${user.birthYear}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "44px 1fr 80px",
                  alignItems: "center",
                  padding: "14px 16px",
                  borderBottom: "1px solid var(--tcrc-line-soft)",
                  background: mine ? "rgba(200,255,62,0.06)" : "transparent",
                  animation: "slide-up 0.3s ease-out both",
                  animationDelay: `${Math.min(index * 0.055, 0.44)}s`,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 6,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: medal ? accentColor : "transparent",
                    color: medal ? accentTextColor : "var(--tcrc-text-secondary)",
                    fontFamily: "var(--font-display)",
                    fontStyle: "italic",
                    fontSize: 18,
                  }}
                >
                  {rank}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "var(--tcrc-text-primary)" }}>
                    {user.name}{" "}
                    <span style={{ color: "var(--tcrc-text-tertiary)", fontWeight: 500, fontSize: 13 }}>
                      &apos;{user.birthYear}
                    </span>
                  </div>
                </div>
                <div
                  className="t-num"
                  style={{ fontSize: 28, textAlign: "right", color: "var(--tcrc-text-primary)" }}
                >
                  {user.score}
                </div>
              </div>
            );
          })}

          {users.length === 0 && (
            <div role="status" style={{ padding: "32px 16px", textAlign: "center", color: "var(--tcrc-text-tertiary)", fontSize: 14 }}>
              {loadState === "loading" && "불러오고 있어요"}
              {loadState === "ready" && "이 달에는 아직 출석 기록이 없어요"}
              {loadState === "failed" && (
                <>
                  랭킹을 불러오지 못했어요
                  <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn btn-ghost btn-block" style={{ marginTop: 12 }}>
                    다시 불러오기
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
