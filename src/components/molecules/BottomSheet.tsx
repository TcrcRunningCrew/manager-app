"use client";

import { useEffect, useRef } from "react";

interface BottomSheetProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** 아래에서 올라오는 시트. 포커스 가두기와 Esc 닫기는 native <dialog> 가 맡는다. */
export function BottomSheet({ title, description, onClose, children }: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="sheet"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3">
        <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-full bg-tcrc-line" />
        <h2 className="text-tcrc-title2">{title}</h2>
        {description && <p className="mt-1 text-tcrc-body text-tcrc-text-tertiary">{description}</p>}
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
