import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export interface NoticeMessage {
  text: string;
  ok: boolean;
  /** Changes for every new message so the same text shown twice restarts the timer. */
  id: number;
}

let nextId = 1;
export function makeNotice(text: string, ok = true): NoticeMessage {
  return { text, ok, id: nextId++ };
}

/** Status message pinned to the top of the screen, visible however far down the page you are. */
export const Notice: React.FC<{ notice: NoticeMessage | null; onClose: () => void; closeLabel: string }> = ({
  notice,
  onClose,
  closeLabel,
}) => {
  useEffect(() => {
    if (!notice) return;
    // Errors stay a little longer so they can be read.
    const timer = setTimeout(onClose, notice.ok ? 5000 : 9000);
    return () => clearTimeout(timer);
  }, [notice, onClose]);

  if (!notice) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center px-4">
      <div
        role={notice.ok ? 'status' : 'alert'}
        className={`pointer-events-auto flex max-w-xl items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md ${
          notice.ok
            ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
            : 'border-red-500/40 bg-red-950/90 text-red-100'
        }`}
      >
        {notice.ok ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
        )}
        <span className="flex-1">{notice.text}</span>
        <button type="button" onClick={onClose} aria-label={closeLabel} className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
