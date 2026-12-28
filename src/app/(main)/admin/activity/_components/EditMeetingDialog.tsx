"use client";

import { useState, useTransition } from "react";
import { BottomSheet } from "@/components/molecules/BottomSheet";
import type { RecentCheckout } from "@/lib/domain/admin/queries";
import { MeetingFields, type MeetingDraft } from "../../_components/MeetingFields";
import { deleteMeetingAction, updateMeetingAction, type ActionResult } from "../actions";

type Props = {
  checkout: RecentCheckout;
  onClose: () => void;
  onDone: () => void;
};

export function EditMeetingDialog({ checkout, onClose, onDone }: Props) {
  const [draft, setDraft] = useState<MeetingDraft>({
    date: checkout.meeting_date,
    time: checkout.meeting_time ?? "",
    activation: checkout.activation,
    location: checkout.location,
    founder: checkout.founder === true,
  });
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const run = (action: () => Promise<ActionResult>) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) onDone();
      else setError(result.message);
    });
  };

  const save = () =>
    run(() =>
      updateMeetingAction(checkout._id, {
        meeting_date: draft.date,
        meeting_time: draft.time || null,
        activation: draft.activation,
        location: draft.location,
        founder: draft.founder,
      }),
    );

  return (
    <BottomSheet title="출석 기록 고치기" description={`${checkout.name} · ${checkout.birthYear}년생`} onClose={onClose}>
      <MeetingFields value={draft} onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} />
      {error && <p role="alert" className="mt-3 text-tcrc-body text-tcrc-status-error">{error}</p>}

      {confirmDelete ? (
        <div className="mt-5">
          <p className="mb-3 text-center text-tcrc-body text-tcrc-text-secondary">이 기록을 지울까요? 지우면 되돌릴 수 없어요.</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setConfirmDelete(false)} disabled={pending} className="btn bg-tcrc-bg-muted text-tcrc-text-primary">
              그대로 두기
            </button>
            <button
              type="button"
              onClick={() => run(() => deleteMeetingAction(checkout._id))}
              disabled={pending}
              className="btn bg-tcrc-status-error text-tcrc-text-inverted disabled:opacity-60"
            >
              {pending ? "지우고 있어요" : "지우기"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-[auto_1fr] gap-2">
          <button type="button" onClick={() => setConfirmDelete(true)} disabled={pending} className="btn bg-tcrc-bg-muted text-tcrc-status-error">
            기록 지우기
          </button>
          <button type="button" onClick={save} disabled={pending} className="btn btn-primary disabled:opacity-60">
            {pending ? "저장하고 있어요" : "저장"}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
