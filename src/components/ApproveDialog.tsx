import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Loader2 } from 'lucide-react';
import type { ArrOptions, LanguageCode, MediaRequest } from '../types';
import { fill, localeFor, type TranslationDict } from '../i18n/translations';

export interface ApproveChoice {
  rootFolder?: string;
  qualityProfileId?: number;
  tags?: number[];
}

/** "1,2 TB" / "850 GB" in the user's language. */
function formatBytes(bytes: number, lang: LanguageCode): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const digits = value < 10 && unit >= 3 ? 1 : 0;
  return `${new Intl.NumberFormat(localeFor(lang), { maximumFractionDigits: digits }).format(value)} ${units[unit]}`;
}

/** Below this the folder is marked as low on space. */
const LOW_SPACE_BYTES = 50 * 1024 ** 3;

/** Pick the root folder (with free space), quality profile and tags before a wish is sent to Sonarr/Radarr. */
export const ApproveDialog: React.FC<{
  request: MediaRequest;
  language: LanguageCode;
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onCancel: () => void;
  onApprove: (choice: ApproveChoice) => Promise<void>;
}> = ({ request, language, t, requestHeaders, onCancel, onApprove }) => {
  const service = `${request.mediaType === 'movie' ? 'radarr' : 'sonarr'}${request.is4k ? '4k' : ''}`;
  const [options, setOptions] = useState<ArrOptions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rootFolder, setRootFolder] = useState('');
  const [qualityProfileId, setQualityProfileId] = useState<number | ''>('');
  const [tags, setTags] = useState<number[]>([]);
  const toggleTag = (id: number) => setTags((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const appName = request.mediaType === 'movie' ? 'Radarr' : 'Sonarr';

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/arr/${service}/options`, {
      method: 'POST',
      headers: { ...requestHeaders(), 'Content-Type': 'application/json' },
      body: '{}',
    })
      .then(async (res) => {
        const body = (await res.json()) as ArrOptions & { error?: string };
        if (!res.ok) throw new Error(body.error || t.errorGeneric);
        if (cancelled) return;
        setOptions(body);
        // Start on the default from the admin panel, else the folder with the most free space.
        const preferred =
          body.rootFolders.find((f) => f.path === body.defaults?.rootFolder) ||
          [...body.rootFolders].sort((a, b) => (b.freeSpace || 0) - (a.freeSpace || 0))[0];
        setRootFolder(preferred?.path || '');
        setQualityProfileId(body.defaults?.qualityProfileId || body.qualityProfiles[0]?.id || '');
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : t.errorGeneric));
    return () => {
      cancelled = true;
    };
  }, [service, requestHeaders, t.errorGeneric]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const folderText = (f: ArrOptions['rootFolders'][number]) => {
    const isDefault = f.path === options?.defaults?.rootFolder ? ` (${t.approveDefault})` : '';
    if (f.freeSpace === undefined) return `${f.path}${isDefault}`;
    const free = formatBytes(f.freeSpace, language);
    const space = f.totalSpace
      ? fill(t.approveFree, { free, total: formatBytes(f.totalSpace, language) })
      : fill(t.approveFreeOnly, { free });
    return `${f.path} — ${space}${isDefault}`;
  };
  const chosen = options?.rootFolders.find((f) => f.path === rootFolder);
  const low = chosen?.freeSpace !== undefined && chosen.freeSpace < LOW_SPACE_BYTES;
  const select =
    'h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="w-full max-w-xl rounded-2xl border border-white/[0.1] bg-[#131924] p-6 shadow-2xl space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">{t.approveTitle}</h2>
          <p className="mt-1 text-sm text-slate-300">
            {request.mediaTitle} ({request.year}) · {request.mediaType === 'movie' ? t.movieLabel : t.seriesLabel}
            {request.is4k ? ' · 4K' : ''}
            {request.requestedSeasons?.length ? ` · ${t.seasonLabel} ${request.requestedSeasons.join(', ')}` : ''}
          </p>
        </div>

        {error ? (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">{error}</p>
        ) : !options ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="approve-folder" className="mb-1 block text-xs text-slate-400">
                {t.approveFolder}
              </label>
              <select
                id="approve-folder"
                value={rootFolder}
                onChange={(e) => setRootFolder(e.target.value)}
                className={`${select} font-mono`}
              >
                {options.rootFolders.map((f) => (
                  <option key={f.path} value={f.path}>
                    {folderText(f)}
                  </option>
                ))}
              </select>
              {chosen?.freeSpace !== undefined && (
                <div className="mt-2 space-y-1">
                  {chosen.totalSpace ? (
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]" title={folderText(chosen)}>
                      <div
                        className={`h-full ${low ? 'bg-red-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.max(2, Math.min(100, (1 - chosen.freeSpace / chosen.totalSpace) * 100))}%` }}
                      />
                    </div>
                  ) : null}
                  {low && (
                    <p className="flex items-center gap-1.5 text-xs text-red-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {t.approveLowSpace}
                    </p>
                  )}
                </div>
              )}
            </div>
            <div>
              <label htmlFor="approve-quality" className="mb-1 block text-xs text-slate-400">
                {t.approveQuality}
              </label>
              <select
                id="approve-quality"
                value={qualityProfileId}
                onChange={(e) => setQualityProfileId(Number(e.target.value))}
                className={select}
              >
                {options.qualityProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.id === options.defaults?.qualityProfileId ? ` (${t.approveDefault})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <p className="mb-1.5 block text-xs text-slate-400">{t.approveTags}</p>
              {options.tags.length === 0 ? (
                <p className="text-xs text-slate-500">{fill(t.approveNoTags, { app: appName })}</p>
              ) : (
                <div className="flex flex-wrap gap-2" role="group" aria-label={t.approveTags}>
                  {options.tags.map((tag) => {
                    const on = tags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleTag(tag.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                          on
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/15 text-white'
                            : 'border-white/[0.12] bg-[#0B0F17] text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {on && <Check className="h-3 w-3" />}
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {request.mediaType === 'series' && (
              <p className="text-xs text-slate-400 leading-relaxed">{t.approveExistingNote}</p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer"
          >
            {t.cancelButton}
          </button>
          <button
            type="button"
            disabled={!options || !rootFolder}
            onClick={() => void onApprove({ rootFolder, qualityProfileId: qualityProfileId || undefined, tags })}
            className="inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-45"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
          >
            <Check className="h-3.5 w-3.5" />
            {t.approveAction}
          </button>
        </div>
      </div>
    </div>
  );
};
