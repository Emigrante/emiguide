import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Code2,
  Container,
  Copy,
  Download,
  FileText,
  Film,
  Home,
  Send,
  Smartphone,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import type { BrandingConfig, LanguageCode, UserAccount } from '../types';
import { formatLocalizedDateTime, SUPPORTED_LANGUAGES, type TranslationDict } from '../i18n/translations';
import {
  ANDROID_KOTLIN_SNIPPET,
  API_ENDPOINTS_SPEC,
  generateCaddyfile,
  generateDockerComposeYaml,
  generateDockerEnvTemplate,
  generateFullDevelopmentPrompt,
  type DockerGenOptions,
} from '../utils/blueprintGenerators';
import { resolvePosterSrc } from '../utils/mediaArtwork';

/** Sample titles for the Android app mock-up (this page does not show real library data). */
const SAMPLE_MEDIA: Array<{
  id: string;
  title: string;
  posterKey: string;
  type: 'movie' | 'series';
  premiereType?: 'series_premiere' | 'season_premiere';
  availability: 'available' | 'unavailable';
  availableAt: string | null;
}> = [
  { id: 's1', title: 'Nordlys: Ekspedisjonen', posterKey: 'poster_nordlys', type: 'movie', availability: 'available', availableAt: new Date().toISOString() },
  { id: 's2', title: 'Skygger ved fjorden', posterKey: 'poster_fjord_shadow', type: 'series', premiereType: 'season_premiere', availability: 'available', availableAt: new Date().toISOString() },
  { id: 's3', title: 'Arktisk Signal', posterKey: 'poster_arctic_signal', type: 'series', premiereType: 'series_premiere', availability: 'unavailable', availableAt: null },
  { id: 's4', title: 'Solaris Orbit', posterKey: 'poster_solaris_orbit', type: 'movie', availability: 'unavailable', availableAt: null },
];

interface BlueprintStudioViewProps {
  branding: BrandingConfig;
  currentUser: UserAccount | null;
  language: LanguageCode;
  t: TranslationDict;
}

type StudioTab = 'prompt' | 'docker' | 'android' | 'api';
type AndroidScreen = 'home' | 'library' | 'detail' | 'requests' | 'profile';

export const BlueprintStudioView: React.FC<BlueprintStudioViewProps> = ({
  branding,
  currentUser,
  language,
  t,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('prompt');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [androidScreen, setAndroidScreen] = useState<AndroidScreen>('library');
  const [androidFilter, setAndroidFilter] = useState<'all' | 'series_premiere' | 'season_premiere'>('all');
  const [pushPreview, setPushPreview] = useState<'approved' | 'available' | null>('available');

  const [dockerOpts, setDockerOpts] = useState<DockerGenOptions>({
    domain: 'media.mittdomene.no',
    webPort: 8080,
    apiPort: 3000,
    ntfyPort: 8090,
    puid: 1000,
    pgid: 1000,
    timezone: 'Europe/Oslo',
    includeNtfy: true,
    includeRedis: true,
  });

  const fullPromptText = useMemo(() => generateFullDevelopmentPrompt(branding, language), [branding, language]);
  const composeYaml = useMemo(() => generateDockerComposeYaml(dockerOpts, branding.appName), [dockerOpts, branding.appName]);
  const envTemplate = useMemo(() => generateDockerEnvTemplate(dockerOpts), [dockerOpts]);
  const caddyfile = useMemo(() => generateCaddyfile(dockerOpts), [dockerOpts]);

  const handleCopy = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: StudioTab; label: string; Icon: React.FC<{ className?: string }> }> = [
    { id: 'prompt', label: t.blueprintTabPrompt, Icon: FileText },
    { id: 'docker', label: t.blueprintTabDocker, Icon: Container },
    { id: 'android', label: t.blueprintTabAndroid, Icon: Smartphone },
    { id: 'api', label: t.blueprintTabApi, Icon: Code2 },
  ];

  const media = SAMPLE_MEDIA;
  // Static sample titles for the Android preview mock-up.
  const featuredAvailable = { id: 'f1', title: 'Nordlys: Ekspedisjonen', posterKey: 'poster_nordlys', overview: '' };
  const featuredMissing = {
    id: 'f2',
    title: 'Solaris Orbit',
    posterKey: 'poster_solaris_orbit',
    overview: 'Den største roterende romstasjonen i bane rundt Europa mister stabilitet samtidig som mannskapet forsøker å berge ti års klimadata.',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.blueprintTitle}</h1>
        <p className="mt-1.5 text-sm text-slate-400 max-w-3xl">{t.blueprintSubtitle}</p>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/[0.08] pb-3">
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Complete Development Prompt */}
      {activeTab === 'prompt' && (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
            <span className="font-display text-sm font-semibold text-white">
              {t.blueprintTabPrompt} ({language.toUpperCase()})
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy('prompt', fullPromptText)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                {copiedId === 'prompt' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedId === 'prompt' ? t.copied : t.copyToClipboard}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload('medianexus-development-prompt.md', fullPromptText)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.downloadFile} (.md)</span>
              </button>
            </div>
          </div>
          <pre className="p-5 text-xs leading-relaxed text-slate-200 overflow-x-auto whitespace-pre-wrap font-mono">
            {fullPromptText}
          </pre>
        </div>
      )}

      {/* Tab 2: Linux Docker Compose Configurator */}
      {activeTab === 'docker' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Linux Docker Parametre</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Domene (Caddy HTTPS)</label>
                <input
                  type="text"
                  value={dockerOpts.domain}
                  onChange={(e) => setDockerOpts({ ...dockerOpts, domain: e.target.value })}
                  className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Web Port</label>
                  <input
                    type="number"
                    value={dockerOpts.webPort}
                    onChange={(e) => setDockerOpts({ ...dockerOpts, webPort: Number(e.target.value) })}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2.5 text-xs text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">API Port</label>
                  <input
                    type="number"
                    value={dockerOpts.apiPort}
                    onChange={(e) => setDockerOpts({ ...dockerOpts, apiPort: Number(e.target.value) })}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2.5 text-xs text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">ntfy Port</label>
                  <input
                    type="number"
                    value={dockerOpts.ntfyPort}
                    onChange={(e) => setDockerOpts({ ...dockerOpts, ntfyPort: Number(e.target.value) })}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2.5 text-xs text-white font-mono tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">PUID</label>
                  <input
                    type="number"
                    value={dockerOpts.puid}
                    onChange={(e) => setDockerOpts({ ...dockerOpts, puid: Number(e.target.value) })}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2.5 text-xs text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">PGID</label>
                  <input
                    type="number"
                    value={dockerOpts.pgid}
                    onChange={(e) => setDockerOpts({ ...dockerOpts, pgid: Number(e.target.value) })}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2.5 text-xs text-white font-mono tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Tidssone (TZ)</label>
                <input
                  type="text"
                  value={dockerOpts.timezone}
                  onChange={(e) => setDockerOpts({ ...dockerOpts, timezone: e.target.value })}
                  className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={dockerOpts.includeNtfy}
                  onChange={(e) => setDockerOpts({ ...dockerOpts, includeNtfy: e.target.checked })}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Inkluder selvhostet ntfy push-server
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dockerOpts.includeRedis}
                  onChange={(e) => setDockerOpts({ ...dockerOpts, includeRedis: e.target.checked })}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Inkluder Redis 7 hurtigbuffer
              </label>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-5">
            {[
              { id: 'compose', title: 'docker-compose.yml', content: composeYaml },
              { id: 'env', title: '.env.example', content: envTemplate },
              { id: 'caddy', title: 'Caddyfile', content: caddyfile },
            ].map((file) => (
              <div key={file.id} className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
                  <span className="font-mono text-xs font-semibold text-white">{file.title}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(file.id, file.content)}
                      className="inline-flex items-center gap-1 rounded border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/5 cursor-pointer"
                    >
                      {copiedId === file.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === file.id ? t.copied : t.copyToClipboard}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(file.title, file.content)}
                      className="inline-flex items-center gap-1 rounded border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/5 cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      <span>{t.downloadFile}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-4 text-xs text-slate-200 overflow-x-auto font-mono leading-relaxed">
                  {file.content}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Android UI Preview + Kotlin Jetpack Compose Spec */}
      {activeTab === 'android' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Android Phone Simulator (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-4">
            <div className="flex flex-wrap justify-center gap-1.5">
              {(
                [
                  { id: 'home', label: 'Startside' },
                  { id: 'library', label: t.navGuide },
                  { id: 'detail', label: t.viewDetails },
                  { id: 'requests', label: t.navRequests },
                  { id: 'profile', label: t.profileTitle },
                ] as const
              ).map((scr) => (
                <button
                  key={scr.id}
                  type="button"
                  onClick={() => setAndroidScreen(scr.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    androidScreen === scr.id ? 'bg-white/15 text-white' : 'bg-[#131924] text-slate-400 hover:text-white'
                  }`}
                >
                  {scr.label}
                </button>
              ))}
            </div>

            {/* Android Device Frame */}
            <div className="w-[320px] rounded-[34px] border-4 border-slate-700 bg-[#0B0F17] shadow-2xl overflow-hidden flex flex-col h-[610px]">
              {/* Status Bar + Simulated Push Banner */}
              <div className="bg-[#131924] px-5 pt-3 pb-2 flex items-center justify-between text-[10px] font-mono text-slate-300 border-b border-white/[0.06]">
                <span>08:15</span>
                <span>5G · {branding.appName}</span>
              </div>

              {pushPreview && (
                <div className="mx-3 mt-2.5 rounded-xl border border-white/15 bg-[#192231] p-2.5 shadow-lg">
                  <div className="flex items-start gap-2">
                    <Bell className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-white">
                        {pushPreview === 'available'
                          ? `${featuredAvailable?.title} · ${t.statusAvailable}`
                          : `${featuredMissing?.title} · ${t.statusApproved}`}
                      </p>
                      <p className="text-[10px] text-slate-300 truncate">
                        {pushPreview === 'available'
                          ? 'Push via ntfy/UnifiedPush · Klar i Plex'
                          : 'Overseerr godkjente forespørselen din'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Android Screen Content */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                {androidScreen === 'home' && featuredAvailable && (
                  <>
                    <div className="relative h-36 rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={resolvePosterSrc(featuredAvailable.posterKey)}
                        alt={featuredAvailable.title}
                        className="h-full w-full object-cover opacity-65"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-transparent to-transparent p-3 flex flex-col justify-end">
                        <p className="text-[10px] font-semibold" style={{ color: 'var(--brand-primary)' }}>
                          {t.guideHeading}
                        </p>
                        <p className="text-sm font-bold text-white">{featuredAvailable.title}</p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-3 flex justify-between text-xs tabular-nums">
                      <div>
                        <p className="text-[10px] text-slate-400">{t.quotaMoviesRemaining}</p>
                        <p className="font-mono font-bold text-white">
                          {currentUser ? currentUser.movieQuotaLimit - currentUser.movieQuotaUsed : 3} / {currentUser?.movieQuotaLimit ?? 5}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">{t.quotaSeriesRemaining}</p>
                        <p className="font-mono font-bold text-white">
                          {currentUser ? currentUser.tvQuotaLimit - currentUser.tvQuotaUsed : 2} / {currentUser?.tvQuotaLimit ?? 3}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {androidScreen === 'library' && (
                  <div className="space-y-2.5">
                    <div className="flex gap-1 overflow-x-auto pb-1">
                      {(
                        [
                          { id: 'all', label: t.filterAll },
                          { id: 'series_premiere', label: t.filterSeriesPremieres },
                          { id: 'season_premiere', label: t.filterSeasonPremieres },
                        ] as const
                      ).map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setAndroidFilter(chip.id)}
                          className={`rounded-md px-2 py-1 text-[10px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                            androidFilter === chip.id ? 'bg-white/15 text-white' : 'bg-[#131924] text-slate-400'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {media
                        .filter((m) => androidFilter === 'all' || m.premiereType === androidFilter)
                        .slice(0, 4)
                        .map((m) => {
                          const avail = m.availability === 'available';
                          return (
                            <div key={m.id} className="rounded-lg overflow-hidden border border-white/10 bg-[#131924] flex flex-col">
                              <img
                                src={resolvePosterSrc(m.posterKey)}
                                alt={m.title}
                                className="aspect-[3/4] w-full object-cover"
                              />
                              <div className="px-2 py-1.5 space-y-0.5">
                                <p className="text-[11px] font-semibold text-white truncate">{m.title}</p>
                                {m.type === 'series' && m.premiereType && (
                                  <p
                                    className="text-[9px] font-semibold truncate"
                                    style={{
                                      color:
                                        m.premiereType === 'series_premiere'
                                          ? 'var(--brand-primary)'
                                          : 'var(--brand-accent)',
                                    }}
                                  >
                                    {m.premiereType === 'series_premiere'
                                      ? t.markerSeriesPremiere
                                      : t.markerSeasonPremiere}
                                  </p>
                                )}
                              </div>
                              <div
                                className={`px-2 py-1.5 text-white flex items-center gap-1 ${
                                  avail ? 'bg-emerald-700' : 'bg-red-700'
                                }`}
                              >
                                {avail ? <CheckCircle2 className="h-3 w-3 shrink-0" /> : <XCircle className="h-3 w-3 shrink-0" />}
                                <div className="min-w-0">
                                  <p className="text-[9px] font-bold leading-none">
                                    {avail ? t.statusAvailable : t.statusUnavailable}
                                  </p>
                                  {avail && m.availableAt && (
                                    <p className="text-[8px] font-mono opacity-85 truncate mt-0.5 tabular-nums">
                                      {formatLocalizedDateTime(m.availableAt, language)}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {androidScreen === 'detail' && featuredMissing && (
                  <div className="space-y-3">
                    <img
                      src={resolvePosterSrc(featuredMissing.posterKey)}
                      alt={featuredMissing.title}
                      className="h-44 w-full rounded-xl object-cover"
                    />
                    <h4 className="font-display text-base font-bold text-white">{featuredMissing.title}</h4>
                    <div className="flex items-center gap-2 rounded-lg bg-red-700 px-3 py-2 text-white text-xs font-semibold">
                      <XCircle className="h-4 w-4" />
                      <span>{t.statusUnavailable}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{featuredMissing.overview}</p>
                    <button
                      type="button"
                      className="w-full rounded-lg py-2.5 text-xs font-semibold"
                      style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                    >
                      {t.requestAction}
                    </button>
                  </div>
                )}

                {androidScreen === 'requests' && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-white">{t.requestsPageTitle}</p>
                    {[featuredAvailable, featuredMissing].filter(Boolean).map((m, idx) => (
                      <div key={m.id} className="rounded-lg border border-white/10 bg-[#131924] p-2.5 flex items-center gap-2.5">
                        <img src={resolvePosterSrc(m.posterKey)} alt={m.title} className="h-12 w-9 rounded object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">{m.title}</p>
                          <p className="text-[10px] text-slate-400">
                            {idx === 0 ? t.statusAvailable : t.statusApproved}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {androidScreen === 'profile' && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-white/10 bg-[#131924] p-3">
                      <p className="text-xs font-semibold text-white">{currentUser?.username || 'plex_user'}</p>
                      <p className="text-[11px] text-emerald-400 mt-0.5">{t.plexAccessGranted}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#131924] p-3 space-y-2">
                      <p className="text-[11px] text-slate-400">{t.languageLabel}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {SUPPORTED_LANGUAGES.map((l) => (
                          <span
                            key={l.code}
                            className={`rounded px-2 py-1 text-[10px] font-mono ${
                              l.code === language ? 'text-black font-bold' : 'bg-[#0B0F17] text-slate-300'
                            }`}
                            style={l.code === language ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                          >
                            {l.shortLabel}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Android Material 3 Bottom Navigation */}
              <div className="grid grid-cols-4 border-t border-white/[0.08] bg-[#131924] py-2 text-[10px]">
                {[
                  { id: 'home', Icon: Home, label: 'Hjem' },
                  { id: 'library', Icon: Film, label: 'Katalog' },
                  { id: 'requests', Icon: Send, label: 'Requests' },
                  { id: 'profile', Icon: UserIcon, label: 'Profil' },
                ].map(({ id, Icon, label }) => {
                  const active = androidScreen === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setAndroidScreen(id as AndroidScreen)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                      style={{ color: active ? 'var(--brand-primary)' : '#94A3B8' }}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPushPreview(pushPreview === 'approved' ? 'available' : 'approved')}
                className="rounded-lg border border-white/10 bg-[#131924] px-3 py-1.5 text-slate-200 hover:bg-white/5 cursor-pointer"
              >
                Simuler Android push ({pushPreview === 'approved' ? 'Tilgjengelig' : 'Godkjent'})
              </button>
            </div>
          </div>

          {/* Kotlin + Jetpack Compose Reference Code (7 cols) */}
          <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
              <span className="font-mono text-xs font-semibold text-white">
                Kotlin + Jetpack Compose + Material 3 + ntfy/UnifiedPush
              </span>
              <button
                type="button"
                onClick={() => handleCopy('kotlin', ANDROID_KOTLIN_SNIPPET)}
                className="inline-flex items-center gap-1 rounded border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/5 cursor-pointer"
              >
                {copiedId === 'kotlin' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedId === 'kotlin' ? t.copied : t.copyToClipboard}</span>
              </button>
            </div>
            <pre className="p-4 text-xs text-slate-200 overflow-x-auto font-mono leading-relaxed">
              {ANDROID_KOTLIN_SNIPPET}
            </pre>
          </div>
        </div>
      )}

      {/* Tab 4: API Endpoints, Data Models & Security */}
      {activeTab === 'api' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Metode</th>
                  <th className="px-4 py-3 font-medium">Endepunkt</th>
                  <th className="px-4 py-3 font-medium">Tilgang</th>
                  <th className="px-4 py-3 font-medium">Funksjon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {API_ENDPOINTS_SPEC.map((ep) => (
                  <tr key={ep.path} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono font-semibold" style={{ color: 'var(--brand-primary)' }}>
                      {ep.method}
                    </td>
                    <td className="px-4 py-3 font-mono text-white">{ep.path}</td>
                    <td className="px-4 py-3 text-slate-300">{ep.auth}</td>
                    <td className="px-4 py-3 text-slate-300">{ep.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-2">
              <h3 className="font-display text-sm font-semibold text-white">Sikkerhet &amp; Secrets</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                API-nøkler for Plex, Overseerr, Sonarr og Radarr krypteres med AES-256-GCM på serveren. Nettleser og Android mottar kun kortlivede sesjoner og maskerte nøkler.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-2">
              <h3 className="font-display text-sm font-semibold text-white">Synkronisering &amp; Cache</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Kombinerer 5-minutters deltasynk mot Plex/Overseerr/Sonarr/Radarr med umiddelbare webhook-oppdateringer ved import og godkjenning.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-2">
              <h3 className="font-display text-sm font-semibold text-white">Feiltoleranse &amp; Logging</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Tidsavbrudd og eksponentiell backoff mot eksterne *arr-tjenester hindrer blokkering dersom én container starter på nytt.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
