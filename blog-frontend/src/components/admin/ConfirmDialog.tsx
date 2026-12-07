"use client";

import { useEffect, useRef } from "react";

interface Props {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** Confirmação com <dialog> nativo (foco preso, Esc fecha). */
export default function ConfirmDialog({ open, title, message, confirmLabel, pending, error, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && !pending && onClose()}
      className="m-auto w-[min(92vw,420px)] rounded-xl border border-border bg-card p-0 text-foreground card-shadow backdrop:bg-overlay"
    >
      <div className="p-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="mt-2 text-sm text-muted">{message}</div>
        {error && <p className="mt-3 rounded-lg border border-danger-border bg-danger-soft p-2.5 text-sm text-danger">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={pending} className="rounded-lg px-3 py-2 text-sm text-muted hover:text-foreground">
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-sm font-medium text-danger hover:border-danger disabled:opacity-50"
          >
            {pending ? "Aguarde..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
