import React, { useState } from 'react';
import { ChevronDown, Loader2, Search, Wrench } from 'lucide-react';
import type { SeasonRepairItem } from '../types';
import { fill, type TranslationDict } from '../i18n/translations';

const keyOf = (i: SeasonRepairItem) => `${i.service}:${i.seriesId}`;

/**
 * Admin panel card that finds wished series where Sonarr does not monitor the wished seasons
 * (left behind by older versions) and marks those seasons for download.
 */
export const SeasonRepairPanel: React.FC<{
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  notify: (text: string, ok?: boolean) => void;
}> = ({ t, requestHeaders, notify }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<SeasonRepairItem[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const post = async <T,>(path: string, body: Record<string, unknown>): Promise<T> => {
    const res = await fetch(path, {
      method: 'POST',
      headers: { ...requestHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    let data: T & { error?: string };
    try {
      data = (await res.json()) as T & { error?: string };
    } catch {
      // Not JSON: a proxy page or an older Guiderr without this function.
      throw new Error(fill(t.errorNotGuiderr, { status: res.status }));
    }
    if (!res.ok) throw new Error(data.error || t.errorGeneric);
    return data;
  };

  const scan = async () => {
    setScanning(true);
    setError(null);
    try {
      const data = await post<{ items: SeasonRepairItem[] }>('/api/admin/arr/season-repair/scan', {});
      setItems(data.items);
      setSelected(new Set(data.items.map(keyOf)));
    } catch (err) {
      setItems(null);
      setError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setScanning(false);
    }
  };

  const repair = async () => {
    setRepairing(true);
    setError(null);
    try {
      const series = (items || []).filter((i) => selected.has(keyOf(i))).map((i) => ({ service: i.service, seriesId: i.seriesId }));
      const result = await post<{ repaired: number; seasons: number; failed: string[] }>('/api/admin/arr/season-repair', { series });
      notify(fill(t.repairDone, { seasons: result.seasons, series: result.repaired }));
      if (result.failed.length) setError(fill(t.repairFailed, { titles: result.failed.join(', ') }));
      await scan();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setRepairing(false);
    }
  };

  const list = items || [];
  const allSelected = list.length > 0 && list.every((i) => selected.has(keyOf(i)));
  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#131924]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-white">
          <Wrench className="h-4 w-4" style={{ color: 'var(--brand-primary)' }} />
          {t.repairTitle}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="space-y-4 border-t border-white/[0.06] px-5 pb-5 pt-4">
          <p className="text-xs text-slate-400">{t.repairDesc}</p>

          <button
            type="button"
            onClick={() => void scan()}
            disabled={scanning || repairing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-[#0B0F17] px-4 text-xs font-semibold text-white hover:border-white/25 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            {scanning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            {t.repairScan}
          </button>

          {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}

          {items && items.length === 0 && <p className="text-sm text-emerald-400">{t.repairNone}</p>}

          {items && items.length > 0 && (
            <div className="space-y-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(list.map(keyOf)))}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                {t.seerrSelectAll}
              </label>

              <div className="max-h-[420px] overflow-y-auto rounded-lg border border-white/[0.06] divide-y divide-white/[0.06]">
                {items.map((i) => (
                  <label key={keyOf(i)} className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-white/[0.03]">
                    <input
                      type="checkbox"
                      checked={selected.has(keyOf(i))}
                      onChange={() => toggle(keyOf(i))}
                      className="h-4 w-4 shrink-0 accent-[var(--brand-primary)]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-white">
                        {i.title}
                        {i.year ? <span className="text-slate-500"> ({i.year})</span> : null}
                        {i.service.endsWith('4k') && (
                          <span className="ml-2 rounded border border-white/15 px-1 py-px text-[10px] font-semibold text-slate-300">4K</span>
                        )}
                      </p>
                      <p className="truncate text-xs text-slate-400">{fill(t.repairWishedBy, { users: i.users.join(', ') })}</p>
                    </div>
                    <span className="shrink-0 text-right text-xs font-mono tabular-nums text-amber-300">
                      {fill(t.repairSeasons, { list: i.seasons.map((n) => `S${n}`).join(', ') })}
                    </span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                disabled={repairing || selected.size === 0}
                onClick={() => void repair()}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
              >
                {repairing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wrench className="h-4 w-4" />}
                {fill(t.repairSelected, { count: selected.size })}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
