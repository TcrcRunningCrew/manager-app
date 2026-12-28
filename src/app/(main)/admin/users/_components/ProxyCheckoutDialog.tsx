"use client";

import { useState, useTransition } from "react";
import { BottomSheet } from "@/components/molecules/BottomSheet";
import { currentTimeKST, formatYMD, todayInKST } from "@/lib/time";
import type { AdminUser } from "@/lib/domain/admin/queries";
import { MeetingFields, type MeetingDraft } from "../../_components/MeetingFields";
import { proxyCheckoutAction } from "../actions";

type Props = {
  user: AdminUser;
  onClose: () => void;
  onDone: () => void;
};

export function ProxyCheckoutDialog({ user, onClose, onDone }: Props) {
  const [draft, setDraft] = useState<MeetingDraft>(() => ({
    date: formatYMD(todayInKST()),
    time: currentTimeKST(),
    activation: "1",
    location: "1",
    founder: false,
  }));
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await proxyCheckoutAction({
        accountId: user.accountId,
        participationDate: draft.date,
        participationTime: draft.time,
        activation: draft.activation,
        location: draft.location,
        isFounder: draft.founder,
      });
      if (result.ok) onDone();
      else setError(result.message);
    });
  };

  return (
    <BottomSheet title={`${user.name}님 대신 출석하기`} onClose={onClose}>
      <MeetingFields value={draft} onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} />
      {error && <p role="alert" className="mt-3 text-tcrc-body text-tcrc-status-error">{error}</p>}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button type="button" onClick={onClose} disabled={pending} className="btn bg-tcrc-bg-muted text-tcrc-text-primary">
          닫기
        </button>
        <button type="button" onClick={submit} disabled={pending} className="btn btn-primary disabled:opacity-60">
          {pending ? "저장하고 있어요" : "출석 저장"}
        </button>
      </div>
    </BottomSheet>
  );
}
