"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Switch } from "@/components/atoms/Switch";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog";
import type { AdminUser } from "@/lib/domain/admin/queries";
import { toggleActivationAction, toggleAdminAction } from "../actions";
import { Avatar } from "../../_components/parts";
import { ProxyCheckoutDialog } from "./ProxyCheckoutDialog";

interface Props {
  users: AdminUser[];
  currentAccountId: string;
}

type Flag = "isAdmin" | "activation";

export function AdminUserList({ users, currentAccountId }: Props) {
  const router = useRouter();
  const [overrides, setOverrides] = useState<Record<string, Partial<AdminUser>>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [proxyUser, setProxyUser] = useState<AdminUser | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const merged = users.map((u) => ({ ...u, ...overrides[u.accountId] }));
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter((u) =>
      [u.name, u.email, u.birthYear].some((v) => String(v ?? "").toLowerCase().includes(q)),
    );
  }, [users, overrides, deferredQuery]);

  const toggle = async (user: AdminUser, flag: Flag) => {
    const next = !user[flag];
    const apply = (value: boolean) =>
      setOverrides((prev) => ({ ...prev, [user.accountId]: { ...prev[user.accountId], [flag]: value } }));

    apply(next);
    setSaving(user.accountId);
    try {
      const action = flag === "isAdmin" ? toggleAdminAction : toggleActivationAction;
      const result = await action(user.accountId, next);
      if (!result.ok) {
        apply(!next);
        setMessage(result.message);
      }
    } catch {
      apply(!next);
      setMessage("저장하지 못했어요. 연결을 확인하고 다시 해 주세요.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <>
      <div className="sticky top-[var(--admin-header-h)] z-10 -mt-4 bg-tcrc-bg-primary pb-3 pt-4">
        <div className="relative">
          <Search
            size={18}
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-tcrc-text-tertiary"
          />
          <input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            placeholder="이름, 이메일, 년생으로 찾기"
            aria-label="크루원 찾기"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 w-full appearance-none rounded-tcrc-lg border border-tcrc-line bg-tcrc-bg-surface px-10 text-[16px] text-tcrc-text-primary placeholder:text-tcrc-text-tertiary focus:border-tcrc-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="검색어 지우기"
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-tcrc-text-tertiary"
            >
              <X size={18} aria-hidden />
            </button>
          )}
        </div>
        {query && (
          <p aria-live="polite" className="mt-2 text-tcrc-caption text-tcrc-text-tertiary">
            {users.length}명 가운데 {filtered.length}명
          </p>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-tcrc-body text-tcrc-text-tertiary">
          ‘{query}’와 맞는 크루원이 없어요
        </p>
      ) : (
        <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((u) => {
            const isMe = u.accountId === currentAccountId;
            return (
              <li
                key={u.accountId}
                className="rounded-tcrc-xl border border-tcrc-border-subtle bg-tcrc-bg-surface p-4 [contain-intrinsic-size:auto_152px] [content-visibility:auto]"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={u.name ?? ""} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-tcrc-body font-semibold">
                      <span className="truncate">{u.name}</span>
                      <span className="shrink-0 font-normal text-tcrc-text-tertiary">{u.birthYear}년생</span>
                      {isMe && (
                        <span className="shrink-0 rounded-tcrc-full bg-tcrc-bg-muted px-2 py-0.5 text-tcrc-label">나</span>
                      )}
                    </p>
                    <p className="truncate text-tcrc-caption text-tcrc-text-tertiary">{u.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProxyUser(u)}
                    disabled={!u.activation}
                    className="h-10 shrink-0 rounded-tcrc-lg bg-tcrc-bg-muted px-3 text-tcrc-body font-semibold active:opacity-60 disabled:opacity-40"
                  >
                    대신 출석
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-6 border-t border-tcrc-border-subtle pt-3 text-tcrc-body text-tcrc-text-secondary">
                  <div className="flex items-center justify-between">
                    운영진
                    <Switch
                      label={`${u.name} 운영진`}
                      checked={!!u.isAdmin}
                      // 자기 권한을 끄면 이 화면으로 돌아올 수 없다
                      disabled={saving === u.accountId || isMe}
                      onChange={() => toggle(u, "isAdmin")}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    활성
                    <Switch
                      label={`${u.name} 활성`}
                      checked={!!u.activation}
                      disabled={saving === u.accountId}
                      onChange={() => toggle(u, "activation")}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {proxyUser && (
        <ProxyCheckoutDialog
          user={proxyUser}
          onClose={() => setProxyUser(null)}
          onDone={() => {
            setProxyUser(null);
            router.refresh();
          }}
        />
      )}
      <ConfirmDialog isOpen={message !== ""} onClose={() => setMessage("")} message={message} />
    </>
  );
}
