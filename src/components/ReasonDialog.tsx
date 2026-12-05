import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';

/** Longest text the server keeps. */
const MAX_TEXT = 500;

export interface ReasonAction {
  label: string;
  tone: 'danger' | 'primary' | 'neutral';
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick: (text: string) => Promise<void>;
}

const TONES: Record<ReasonAction['tone'], string> = {
  danger: 'border border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25',
  primary: 'border border-transparent',
  neutral: 'border border-white/[0.12] text-slate-200 hover:border-white/25',
};

/**
 * A small window with an optional text (a reason or an answer) and one or more actions. The last action
 * also runs on Ctrl/Cmd + Enter. Used to decline a wish, to regret one and to decide on a regret.
 */
export const ReasonDialog: React.FC<{
  title: string;
  subtitle?: string;
  label: string;
  placeholder: string;
  help: string;
  cancelLabel: string;
  closeLabel: string;
  actions: ReasonAction[];
  onCancel: () => void;
  children?: React.ReactNode;
}> = ({ title, subtitle, label, placeholder, help, cancelLabel, closeLabel, actions, onCancel, children }) => {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    field.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && busy === null) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  const run = async (index: number) => {
    const action = actions[index];
    if (!action || action.disabled || busy !== null) return;
    setBusy(index);
    try {
      await action.onClick(text.trim());
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={subtitle ? `${title} ${subtitle}` : title}
      onMouseDown={(e) => e.target === e.currentTarget && busy === null && onCancel()}
    >
      <form
        className="relative w-full max-w-md space-y-4 rounded-2xl border border-white/[0.1] bg-[#131924] p-6 shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          void run(actions.length - 1);
        }}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={busy !== null}
          aria-label={closeLabel}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white hover:bg-black/70 cursor-pointer disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="pr-10">
          <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
        </div>

        {children}

        <label className="block text-xs font-medium text-slate-300">
          {label}
          <textarea
            ref={field}
            value={text}
            maxLength={MAX_TEXT}
            rows={3}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // Ctrl/Cmd + Enter runs the last action; Enter alone makes a new line.
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void run(actions.length - 1);
              }
            }}
            placeholder={placeholder}
            className="mt-1.5 w-full resize-y rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </label>
        <div className="flex items-start justify-between gap-3 text-xs text-slate-500">
          <p>{help}</p>
          <span className="shrink-0 font-mono tabular-nums">
            {text.length}/{MAX_TEXT}
          </span>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy !== null}
            className="mr-auto rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/25 cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          {actions.map((action, i) => (
            <button
              key={action.label}
              type={i === actions.length - 1 ? 'submit' : 'button'}
              onClick={i === actions.length - 1 ? undefined : () => void run(i)}
              disabled={busy !== null || action.disabled}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50 ${TONES[action.tone]}`}
              style={action.tone === 'primary' ? { backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' } : undefined}
            >
              {busy === i ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : action.icon}
              {action.label}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
};
