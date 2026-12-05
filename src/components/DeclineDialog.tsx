import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X, XCircle } from 'lucide-react';
import type { MediaRequest } from '../types';
import type { TranslationDict } from '../i18n/translations';

/** Longest reason the server keeps. */
const MAX_REASON = 500;

/**
 * Asks the admin to confirm declining a wish, with an optional reason that the user sees on the wish,
 * in the notification and in the e-mail.
 */
export const DeclineDialog: React.FC<{
  request: MediaRequest;
  t: TranslationDict;
  onCancel: () => void;
  onDecline: (reason: string) => Promise<void>;
}> = ({ request, t, onCancel, onDecline }) => {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    field.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  const decline = async () => {
    setBusy(true);
    try {
      await onDecline(reason.trim());
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.declineTitle} ${request.mediaTitle}`}
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}
    >
      <form
        className="relative w-full max-w-md space-y-4 rounded-2xl border border-white/[0.1] bg-[#131924] p-6 shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          void decline();
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label={t.closeModal}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white hover:bg-black/70 cursor-pointer disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="pr-10">
          <h2 className="font-display text-lg font-semibold text-white">{t.declineTitle}</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            {request.mediaTitle}
            {request.year ? ` (${request.year})` : ''} · {request.username}
          </p>
        </div>

        <label className="block text-xs font-medium text-slate-300">
          {t.declineReasonLabel}
          <textarea
            ref={field}
            value={reason}
            maxLength={MAX_REASON}
            rows={3}
            onChange={(e) => setReason(e.target.value)}
            onKeyDown={(e) => {
              // Ctrl/Cmd + Enter declines; Enter alone makes a new line.
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void decline();
              }
            }}
            placeholder={t.declineReasonPlaceholder}
            className="mt-1.5 w-full resize-y rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </label>
        <div className="flex items-start justify-between gap-3 text-xs text-slate-500">
          <p>{t.declineReasonHelp}</p>
          <span className="shrink-0 font-mono tabular-nums">
            {reason.length}/{MAX_REASON}
          </span>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 cursor-pointer disabled:opacity-50"
          >
            {t.cancelButton}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25 cursor-pointer disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
            {t.declineConfirm}
          </button>
        </div>
      </form>
    </div>
  );
};
