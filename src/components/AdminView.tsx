import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Mail,
  Palette,
  RefreshCw,
  RotateCcw,
  Server,
  Settings2,
  Shield,
  Terminal,
  Upload,
  Users,
  Webhook,
} from 'lucide-react';
import type {
  ArrOptions,
  ArrServiceKey,
  BootstrapPayload,
  BrandingConfig,
  DiscoveredPlexServer,
  EmailSettingsView,
  IntegrationsPublicView,
  LanguageCode,
  OperationalLog,
  QuotaPeriod,
  QuotaSetting,
  RequestPermissions,
  ServiceEndpointView,
  ServiceKey,
  SystemSettings,
  UserAccount,
} from '../types';
import { SUPPORTED_LANGUAGES, clockOptions, formatServerText, type TranslationDict } from '../i18n/translations';
import { extractPaletteFromImageDataUrl } from '../utils/paletteExtractor';
import { periodLabel } from '../utils/quota';
import { EmailSettingsPanel } from './EmailSettingsPanel';
import { DEFAULT_WATERMARK } from './Watermark';

interface AdminViewProps {
  integrations: IntegrationsPublicView | null;
  discoveredPlexServers: DiscoveredPlexServer[];
  ownerClaimed: boolean;
  branding: BrandingConfig;
  settings: SystemSettings;
  appInfo: BootstrapPayload['appInfo'];
  email: EmailSettingsView | null;
  onSaveEmail: (patch: Record<string, unknown>) => Promise<boolean>;
  onTestEmail: (body: Record<string, unknown>) => Promise<{ ok: boolean; message: string }>;
  users: UserAccount[];
  logs: OperationalLog[];
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onSaveIntegrations: (payload: Record<string, unknown>) => Promise<void>;
  onSaveSettings: (patch: Partial<SystemSettings>) => Promise<void>;
  onSelectPlexServer: (machineIdentifier: string, connectionUri: string) => Promise<void>;
  onResetFreshSetup: () => Promise<void>;
  onOpenAuthModal: () => void;
  onTestService: (
    service: ServiceKey | 'ntfy',
    formValues?: { url?: string; apiKey?: string }
  ) => Promise<{ ok: boolean; message: string; unsaved?: boolean }>;
  /** Shows a message pinned to the top of the screen. */
  notify: (text: string, ok?: boolean) => void;
  onRunSync: () => Promise<void>;
  onSaveBranding: (branding: Partial<BrandingConfig>) => Promise<void>;
  onUpdateUser: (userId: string, patch: Partial<UserAccount>) => Promise<void>;
}

type AdminTab = 'integrations' | 'settings' | 'email' | 'branding' | 'webhooks' | 'users' | 'logs';

interface ArrFormState {
  enabled: boolean;
  url: string;
  apiKey: string;
  qualityProfileId: number | null;
  rootFolder: string;
}

const ARR_CARDS: Array<{ service: ArrServiceKey; title: string; placeholder: string; is4k: boolean }> = [
  { service: 'sonarr', title: 'Sonarr (TV-serier)', placeholder: 'http://sonarr:8989', is4k: false },
  { service: 'sonarr4k', title: 'Sonarr 4K', placeholder: 'http://sonarr4k:8989', is4k: true },
  { service: 'radarr', title: 'Radarr (Filmer)', placeholder: 'http://radarr:7878', is4k: false },
  { service: 'radarr4k', title: 'Radarr 4K', placeholder: 'http://radarr4k:7878', is4k: true },
];

function arrFormFrom(view?: ServiceEndpointView): ArrFormState {
  return {
    enabled: view?.enabled ?? false,
    url: view?.url || '',
    apiKey: '',
    qualityProfileId: view?.extra?.qualityProfileId ? Number(view.extra.qualityProfileId) : null,
    rootFolder: String(view?.extra?.rootFolder || ''),
  };
}

const inputClass =
  'h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none';

export const AdminView: React.FC<AdminViewProps> = ({
  integrations,
  discoveredPlexServers,
  ownerClaimed,
  branding,
  settings,
  appInfo,
  email,
  onSaveEmail,
  onTestEmail,
  users,
  logs,
  t,
  requestHeaders,
  onSaveIntegrations,
  onSaveSettings,
  onSelectPlexServer,
  onResetFreshSetup,
  onOpenAuthModal,
  onTestService,
  notify,
  onRunSync,
  onSaveBranding,
  onUpdateUser,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('integrations');
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [selectingServerId, setSelectingServerId] = useState<string | null>(null);
  const [selectedConnByServer, setSelectedConnByServer] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Plex
  const [plexUrl, setPlexUrl] = useState(integrations?.plex.url || '');
  const [plexKey, setPlexKey] = useState('');
  const [plexEnabled, setPlexEnabled] = useState(integrations?.plex.enabled ?? false);
  const [plexServerName, setPlexServerName] = useState(String(integrations?.plex.extra?.serverName || 'Min Plex-server'));
  const [plexMachineId, setPlexMachineId] = useState(String(integrations?.plex.extra?.machineIdentifier || ''));
  const [plexClientId, setPlexClientId] = useState(String(integrations?.plex.extra?.clientId || ''));

  // Refill the form only when the *saved* values change (after a save or server pick), not when a
  // connection test merely updates the status text, so typed but unsaved values are kept.
  const savedPlex = integrations?.plex;
  useEffect(() => {
    if (!savedPlex) return;
    setPlexUrl(savedPlex.url || '');
    setPlexEnabled(savedPlex.enabled);
    setPlexServerName(String(savedPlex.extra?.serverName || ''));
    setPlexMachineId(String(savedPlex.extra?.machineIdentifier || ''));
    setPlexClientId(String(savedPlex.extra?.clientId || ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    savedPlex?.url,
    savedPlex?.enabled,
    savedPlex?.extra?.serverName,
    savedPlex?.extra?.machineIdentifier,
    savedPlex?.extra?.clientId,
  ]);

  // TMDB
  const [tmdbEnabled, setTmdbEnabled] = useState(integrations?.tmdb.enabled ?? false);
  const [tmdbKey, setTmdbKey] = useState('');
  const savedTmdbEnabled = integrations?.tmdb.enabled;
  useEffect(() => {
    if (savedTmdbEnabled !== undefined) setTmdbEnabled(savedTmdbEnabled);
  }, [savedTmdbEnabled]);

  // Sonarr / Radarr (regular and 4K)
  const [arrForms, setArrForms] = useState<Record<ArrServiceKey, ArrFormState>>(() => ({
    sonarr: arrFormFrom(integrations?.sonarr),
    sonarr4k: arrFormFrom(integrations?.sonarr4k),
    radarr: arrFormFrom(integrations?.radarr),
    radarr4k: arrFormFrom(integrations?.radarr4k),
  }));
  // Same rule as for Plex: only refill a card when its saved settings (or key) changed.
  const arrSignature = (view?: ServiceEndpointView) =>
    view ? JSON.stringify([view.enabled, view.url, view.maskedSecret, view.extra?.qualityProfileId, view.extra?.rootFolder]) : '';
  const arrSignatures = ARR_CARDS.map(({ service }) => arrSignature(integrations?.[service])).join('|');
  const lastArrSignatures = useRef<Record<string, string>>({});
  useEffect(() => {
    if (!integrations) return;
    setArrForms((prev) => {
      const next = { ...prev };
      for (const { service } of ARR_CARDS) {
        const sig = arrSignature(integrations[service]);
        if (lastArrSignatures.current[service] !== sig) {
          next[service] = arrFormFrom(integrations[service]);
          lastArrSignatures.current[service] = sig;
        }
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrSignatures]);
  const updateArr = (service: ArrServiceKey, patch: Partial<ArrFormState>) =>
    setArrForms((prev) => ({ ...prev, [service]: { ...prev[service], ...patch } }));

  // System settings
  const [settingsForm, setSettingsForm] = useState<SystemSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  useEffect(() => setSettingsForm(settings), [settings]);

  // Notifications & Webhooks
  const [ntfyUrl, setNtfyUrl] = useState(integrations?.notifications.ntfyUrl || 'https://ntfy.sh');
  const [ntfyTopic, setNtfyTopic] = useState(integrations?.notifications.ntfyTopic || 'plexguide-alerts');
  const [fcmEnabled, setFcmEnabled] = useState(integrations?.notifications.fcmEnabled ?? false);
  const [fcmKey, setFcmKey] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [notifyApproved, setNotifyApproved] = useState(integrations?.notifications.notifyOnApproved ?? true);
  const [notifyAvailable, setNotifyAvailable] = useState(integrations?.notifications.notifyOnAvailable ?? true);

  // Branding state
  const [appName, setAppName] = useState(branding.appName);
  const [serverName, setServerName] = useState(branding.serverName || String(integrations?.plex.extra?.serverName || 'Plex'));
  const [previewLogo, setPreviewLogo] = useState<string | null>(branding.logoDataUrl);
  const [previewPalette, setPreviewPalette] = useState(branding.palette);

  useEffect(() => {
    setAppName(branding.appName);
    setServerName(branding.serverName || 'Plex');
    setPreviewLogo(branding.logoDataUrl);
    setPreviewPalette(branding.palette);
  }, [branding]);

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://media.example.com';

  const handleCopy = (key: string, value: string) => {
    void navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSaveAllIntegrations = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const arrPayload = Object.fromEntries(
        ARR_CARDS.map(({ service }) => {
          const f = arrForms[service];
          return [
            service,
            {
              enabled: f.enabled,
              url: f.url,
              ...(f.apiKey ? { apiKey: f.apiKey } : {}),
              qualityProfileId: f.qualityProfileId,
              rootFolder: f.rootFolder,
            },
          ];
        })
      );
      await onSaveIntegrations({
        plex: {
          enabled: plexEnabled,
          url: plexUrl,
          ...(plexKey ? { apiKey: plexKey } : {}),
          serverName: plexServerName,
          machineIdentifier: plexMachineId,
          clientId: plexClientId,
        },
        tmdb: {
          enabled: tmdbEnabled,
          ...(tmdbKey ? { apiKey: tmdbKey } : {}),
        },
        ...arrPayload,
        notifications: {
          ntfyUrl,
          ntfyTopic,
          fcmEnabled,
          ...(fcmKey ? { fcmServerKey: fcmKey } : {}),
          ...(webhookSecret ? { webhookSecret } : {}),
          notifyOnApproved: notifyApproved,
          notifyOnAvailable: notifyAvailable,
        },
      });
      setPlexKey('');
      setTmdbKey('');
      setFcmKey('');
      setWebhookSecret('');
      notify('Konfigurasjon lagret og kryptert på server.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await onSaveSettings(settingsForm);
      notify(t.settingsSaved);
    } catch (err) {
      notify(err instanceof Error ? err.message : t.errorGeneric, false);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      setPreviewLogo(dataUrl);
      const extracted = await extractPaletteFromImageDataUrl(dataUrl);
      setPreviewPalette(extracted);
      await onSaveBranding({
        appName,
        serverName,
        logoDataUrl: dataUrl,
        palette: extracted,
      });
      notify(`Fargepalett utledet automatisk fra ${file.name} (${extracted.primary})`);
    };
    reader.readAsDataURL(file);
  };

  const handleResetBranding = async () => {
    const defaultPalette = {
      primary: '#E5A00D',
      primaryHover: '#F5B526',
      contrast: '#0B0F17',
      accent: '#38BDF8',
      surfaceTint: 'rgba(229, 160, 13, 0.08)',
    };
    setPreviewLogo(null);
    setPreviewPalette(defaultPalette);
    setAppName('PlexGuide');
    setServerName('Plex');
    await onSaveBranding({
      appName: 'PlexGuide',
      serverName: 'Plex',
      logoDataUrl: null,
      palette: defaultPalette,
    });
    notify('Standard branding gjenopprettet.');
  };

  const tabs: Array<{ id: AdminTab; label: string; Icon: React.FC<{ className?: string }> }> = [
    { id: 'integrations', label: t.tabIntegrations, Icon: Server },
    { id: 'settings', label: t.tabSettings, Icon: Settings2 },
    { id: 'email', label: t.tabEmail, Icon: Mail },
    { id: 'branding', label: t.tabBranding, Icon: Palette },
    { id: 'webhooks', label: t.tabWebhooks, Icon: Webhook },
    { id: 'users', label: t.tabUsers, Icon: Users },
    { id: 'logs', label: t.tabLogs, Icon: Terminal },
  ];

  const anyArr = ARR_CARDS.some(({ service }) => integrations?.[service].url);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.adminTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-400">{t.adminSubtitle}</p>
        </div>

        <button
          type="button"
          disabled={syncing}
          onClick={async () => {
            setSyncing(true);
            try {
              await onRunSync();
              notify('Synkronisering fullført.');
            } finally {
              setSyncing(false);
            }
          }}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/[0.12] bg-[#131924] px-4 text-xs font-semibold text-white hover:border-white/25 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} style={{ color: 'var(--brand-primary)' }} />
          <span>{t.syncNow}</span>
        </button>
      </div>


      {/* Sub-tabs */}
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

      {/* Tab 1: Integrations */}
      {activeTab === 'integrations' && (
        <form onSubmit={handleSaveAllIntegrations} className="space-y-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">Koble til din egen medie-stack</p>
              <p className="text-xs text-slate-400">
                1. Velg Plex-server · 2. Legg inn TMDB-nøkkel · 3. Legg inn Sonarr/Radarr (og eventuelt 4K) · 4. Klikk{' '}
                <span className="text-slate-200 font-medium">{t.saveConfig}</span>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs shrink-0">
              <span className={integrations?.plex.url ? 'text-emerald-400' : 'text-slate-400'}>
                Plex: {integrations?.plex.url ? 'Konfigurert' : 'Venter'}
              </span>
              <span className={integrations?.tmdb.hasSecret ? 'text-emerald-400' : 'text-slate-400'}>
                TMDB: {integrations?.tmdb.hasSecret ? 'Konfigurert' : 'Venter'}
              </span>
              <span className={anyArr ? 'text-emerald-400' : 'text-slate-400'}>
                Sonarr/Radarr: {anyArr ? 'Konfigurert' : 'Venter'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Plex */}
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Plex Media Server</h3>
                  <p className="text-xs text-slate-400">{integrations?.plex.lastMessage || 'Ikke testet'}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={plexEnabled}
                    onChange={(e) => setPlexEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  {t.enabledLabel}
                </label>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Server URL</label>
                  <input
                    type="url"
                    value={plexUrl}
                    onChange={(e) => setPlexUrl(e.target.value)}
                    placeholder="http://plex:32400"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    X-Plex-Token {integrations?.plex.hasSecret ? `(${integrations.plex.maskedSecret})` : ''}
                  </label>
                  <input
                    type="password"
                    value={plexKey}
                    onChange={(e) => setPlexKey(e.target.value)}
                    placeholder={integrations?.plex.hasSecret ? t.keepKeyPlaceholder : 'Lim inn Plex-token'}
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">{t.serverNameLabel}</label>
                    <input
                      type="text"
                      value={plexServerName}
                      onChange={(e) => setPlexServerName(e.target.value)}
                      placeholder="Plex"
                      className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Machine ID</label>
                    <input
                      type="text"
                      value={plexMachineId}
                      onChange={(e) => setPlexMachineId(e.target.value)}
                      placeholder="Valgfri server-ID"
                      className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">PLEX_CLIENT_ID (auto-generert per Docker-installasjon)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={plexClientId}
                      onChange={(e) => setPlexClientId(e.target.value)}
                      placeholder="Genereres automatisk ved oppstart"
                      className="h-9 flex-1 rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPlexClientId(
                          typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `plexguide-${Date.now()}`
                        )
                      }
                      className="rounded-lg border border-white/[0.12] px-3 text-xs font-medium text-slate-200 hover:bg-white/[0.05] whitespace-nowrap cursor-pointer"
                    >
                      Ny ID
                    </button>
                  </div>
                </div>
                {discoveredPlexServers.length > 0 && (
                  <div className="rounded-lg border border-white/[0.08] bg-[#0B0F17] p-3 space-y-2.5">
                    <p className="text-xs font-semibold text-white">
                      Oppdagede Plex-servere fra innlogget konto ({discoveredPlexServers.length})
                    </p>
                    <div className="space-y-2.5">
                      {discoveredPlexServers.map((srv) => {
                        const defaultConn =
                          srv.connections.find((c) => !c.relay && c.local) ||
                          srv.connections.find((c) => !c.relay && c.uri.startsWith('https://')) ||
                          srv.connections.find((c) => !c.relay) ||
                          srv.connections[0];
                        const chosenUri = selectedConnByServer[srv.machineIdentifier] || defaultConn?.uri || '';
                        const isSelected = plexMachineId === srv.machineIdentifier;
                        return (
                          <div
                            key={srv.machineIdentifier}
                            className={`rounded-lg border p-2.5 space-y-2 ${
                              isSelected ? 'border-[var(--brand-primary)] bg-white/[0.03]' : 'border-white/[0.08]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-white truncate">
                                {srv.name} {srv.owned ? '· Eier' : '· Delt'}
                              </p>
                              <button
                                type="button"
                                disabled={selectingServerId === srv.machineIdentifier || !chosenUri}
                                onClick={async () => {
                                  if (!chosenUri) return;
                                  setSelectingServerId(srv.machineIdentifier);
                                  try {
                                    await onSelectPlexServer(srv.machineIdentifier, chosenUri);
                                    notify(`Valgte Plex-server "${srv.name}" (${chosenUri})`);
                                  } finally {
                                    setSelectingServerId(null);
                                  }
                                }}
                                className="rounded-md px-2.5 py-1 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                                style={{
                                  backgroundColor: isSelected ? 'rgba(255,255,255,0.1)' : 'var(--brand-primary)',
                                  color: isSelected ? '#FFFFFF' : 'var(--brand-contrast)',
                                }}
                              >
                                {isSelected ? 'Valgt' : 'Velg denne'}
                              </button>
                            </div>
                            {srv.connections.length > 0 && (
                              <select
                                value={chosenUri}
                                onChange={(e) =>
                                  setSelectedConnByServer((prev) => ({
                                    ...prev,
                                    [srv.machineIdentifier]: e.target.value,
                                  }))
                                }
                                className="h-8 w-full rounded border border-white/[0.1] bg-[#131924] px-2 font-mono text-[11px] text-slate-200 focus:outline-none"
                              >
                                {srv.connections.map((c) => (
                                  <option key={c.uri} value={c.uri}>
                                    {c.local ? '[Lokal LAN] ' : c.relay ? '[Relay] ' : '[Ekstern] '}
                                    {c.uri}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onTestService('plex', { url: plexUrl, apiKey: plexKey });
                    notify(`Plex: ${res.message}${res.unsaved ? ` ${t.unsavedTestNote}` : ''}`, res.ok);
                  }}
                  className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
                >
                  {t.testConnection}
                </button>
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
                >
                  Hent mine Plex-servere
                </button>
              </div>
            </div>

            {/* TMDB */}
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">TMDB (The Movie Database)</h3>
                  <p className="text-xs text-slate-400">{integrations?.tmdb.lastMessage || 'Ikke testet'}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tmdbEnabled}
                    onChange={(e) => setTmdbEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  {t.enabledLabel}
                </label>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{t.tmdbHelp}</p>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  API Key / Read Access Token {integrations?.tmdb.hasSecret ? `(${integrations.tmdb.maskedSecret})` : ''}
                </label>
                <input
                  type="password"
                  value={tmdbKey}
                  onChange={(e) => setTmdbKey(e.target.value)}
                  placeholder={integrations?.tmdb.hasSecret ? t.keepKeyPlaceholder : 'Lim inn TMDB API-nøkkel'}
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestService('tmdb', { apiKey: tmdbKey });
                  notify(`TMDB: ${res.message}${res.unsaved ? ` ${t.unsavedTestNote}` : ''}`, res.ok);
                }}
                className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                {t.testConnection}
              </button>
            </div>

            {ARR_CARDS.map((card) => (
              <ArrCard
                key={card.service}
                {...card}
                view={integrations?.[card.service]}
                form={arrForms[card.service]}
                t={t}
                requestHeaders={requestHeaders}
                onChange={(patch) => updateArr(card.service, patch)}
                onTest={async () => {
                  const res = await onTestService(card.service, { url: arrForms[card.service].url, apiKey: arrForms[card.service].apiKey });
                  notify(`${card.title}: ${res.message}${res.unsaved ? ` ${t.unsavedTestNote}` : ''}`, res.ok);
                }}
              />
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#131924] p-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">
                Universell Docker-installasjon ·{' '}
                <span className={ownerClaimed ? 'text-emerald-400' : 'text-amber-300'}>
                  {ownerClaimed ? 'Eier koblet via Plex OAuth' : 'Ikke låst (første Plex-innlogging blir Admin)'}
                </span>
              </p>
              <p className="text-xs text-slate-400">
                Hver instans genererer egen krypteringsnøkkel og Client ID ved oppstart slik at hvem som helst kan
                deploye i Docker og koble til egen Plex-server.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-200 hover:bg-red-500/20 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Test fersk Docker-start</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setConfirmReset(false);
                      await onResetFreshSetup();
                    }}
                    className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                  >
                    Bekreft nullstilling
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 cursor-pointer"
                  >
                    {t.cancelButton}
                  </button>
                </div>
              )}
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
              >
                {t.saveConfig}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab: System settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">{t.settingsLanguageLabel}</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <label
                    key={lang.code}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
                      settingsForm.defaultLanguage === lang.code
                        ? 'border-[var(--brand-primary)] bg-white/[0.05] text-white'
                        : 'border-white/[0.08] bg-[#0B0F17] text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="defaultLanguage"
                      checked={settingsForm.defaultLanguage === lang.code}
                      onChange={() => setSettingsForm((s) => ({ ...s, defaultLanguage: lang.code as LanguageCode }))}
                      className="accent-[var(--brand-primary)]"
                    />
                    <span>{lang.label}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">{t.settingsLanguageHelp}</p>
            </div>

            <div>
              <label htmlFor="guideDays" className="block text-xs font-medium text-slate-300 mb-2">
                {t.settingsGuideDaysLabel}
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="guideDays"
                  type="number"
                  min={1}
                  max={90}
                  value={settingsForm.guideDaysAhead}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, guideDaysAhead: Number(e.target.value) }))}
                  className="h-10 w-24 rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono tabular-nums focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[7, 14, 30, 60].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSettingsForm((s) => ({ ...s, guideDaysAhead: d }))}
                      className={`rounded-md border px-2.5 py-1 text-xs font-mono cursor-pointer ${
                        settingsForm.guideDaysAhead === d
                          ? 'border-[var(--brand-primary)] text-white'
                          : 'border-white/[0.1] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-400">{t.settingsGuideDaysHelp}</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">{t.settingsTimeFormatLabel}</label>
              <div className="grid grid-cols-2 gap-2">
                {(['24h', '12h'] as const).map((format) => (
                  <label
                    key={format}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
                      (settingsForm.timeFormat || '24h') === format
                        ? 'border-[var(--brand-primary)] bg-white/[0.05] text-white'
                        : 'border-white/[0.08] bg-[#0B0F17] text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="timeFormat"
                      checked={(settingsForm.timeFormat || '24h') === format}
                      onChange={() => setSettingsForm((s) => ({ ...s, timeFormat: format }))}
                      className="accent-[var(--brand-primary)]"
                    />
                    <span>{format === '24h' ? t.timeFormat24 : t.timeFormat12}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-5">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">{t.settingsQuotaMovies}</label>
                <QuotaEditor
                  value={settingsForm.defaultMovieQuota}
                  t={t}
                  onChange={(q) => setSettingsForm((s) => ({ ...s, defaultMovieQuota: q }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">{t.settingsQuotaSeries}</label>
                <QuotaEditor
                  value={settingsForm.defaultTvQuota}
                  t={t}
                  onChange={(q) => setSettingsForm((s) => ({ ...s, defaultTvQuota: q }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Standard tilgang for nye brukere</label>
                <PermissionEditor
                  value={settingsForm.defaultPermissions}
                  onChange={(p) => setSettingsForm((s) => ({ ...s, defaultPermissions: p }))}
                />
              </div>
            </div>
            <p className="text-xs text-slate-400">
              {t.settingsQuotaHelp} Kvoten gjelder per kalenderperiode (dag, uke fra mandag, måned eller år), og avslåtte
              ønsker teller ikke.
            </p>
            <button
              type="submit"
              disabled={savingSettings}
              className="rounded-lg px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
            >
              {t.saveConfig}
            </button>
          </div>
        </form>
      )}


      {/* Tab: E-mail */}
      {activeTab === 'email' && (
        <EmailSettingsPanel
          email={email}
          serverName={branding.serverName}
          appName={branding.appName}
          logoDataUrl={branding.emailLogoDataUrl || (branding.logoDataUrl?.startsWith('data:image/svg') ? null : branding.logoDataUrl)}
          onSave={onSaveEmail}
          onTest={onTestEmail}
          notify={notify}
        />
      )}

      {/* Tab 2: Logo & Automatic Color Palette Extraction */}
      {activeTab === 'branding' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">{t.appNameLabel}</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="h-10 flex-1 rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3.5 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveBranding({ appName, serverName, logoDataUrl: previewLogo, palette: previewPalette });
                    notify(`Branding og servernavn lagret ("${formatServerText(t.guideHeading, serverName)}").`);
                  }}
                  className="rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                >
                  {t.saveConfig}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">{t.serverNameLabel}</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  placeholder="Plex"
                  className="h-10 flex-1 rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3.5 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveBranding({ appName, serverName, logoDataUrl: previewLogo, palette: previewPalette });
                    notify(`Servernavn lagret: "${formatServerText(t.guideHeading, serverName)}"`);
                  }}
                  className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.05] cursor-pointer"
                >
                  {t.saveConfig}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Forsidetekst:{' '}
                <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                  {formatServerText(t.guideHeading, serverName)}
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">{t.uploadLogo}</label>
              <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#0B0F17] p-8 text-center hover:border-[var(--brand-primary)] transition-colors cursor-pointer">
                {previewLogo ? (
                  <img
                    src={previewLogo}
                    alt={appName}
                    className="h-20 w-20 object-contain rounded-lg mb-3"
                  />
                ) : (
                  <Upload className="h-8 w-8 text-slate-400 mb-2" />
                )}
                <span className="text-xs font-medium text-slate-200">{t.uploadLogo}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleResetBranding}
              className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer"
            >
              {t.resetLogo}
            </button>
          </div>

          {/* Extracted Palette Preview */}
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-5">
            <h3 className="font-display text-base font-semibold text-white">{t.extractedPaletteHeading}</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Primary', hex: previewPalette.primary },
                { label: 'Primary Hover', hex: previewPalette.primaryHover },
                { label: 'Accent', hex: previewPalette.accent },
                { label: 'Contrast Text', hex: previewPalette.contrast },
              ].map((swatch) => (
                <div key={swatch.label} className="rounded-lg border border-white/[0.08] bg-[#0B0F17] p-3 flex items-center gap-3">
                  <span
                    className="h-9 w-9 rounded-md border border-white/15 shrink-0"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div>
                    <p className="text-xs text-slate-400">{swatch.label}</p>
                    <p className="font-mono text-xs font-semibold text-white">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0B0F17] p-4 space-y-3">
              <p className="text-xs text-slate-400">Live UI-forhåndsvisning (Web + Android Material 3)</p>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="rounded-lg px-4 py-2 text-xs font-semibold"
                  style={{ backgroundColor: previewPalette.primary, color: previewPalette.contrast }}
                >
                  {t.requestAction}
                </span>
                <span
                  className="rounded-lg border px-4 py-2 text-xs font-medium"
                  style={{ borderColor: previewPalette.accent, color: previewPalette.accent }}
                >
                  {t.viewDetails}
                </span>
              </div>
            </div>
          </div>

          <WatermarkCard branding={branding} onSave={onSaveBranding} notify={notify} />

          <ImageUploadCard
            title="Favicon"
            description="Ikonet i nettleserfanen. Last opp .ico, .png eller .svg, helst kvadratisk (32×32 eller større)."
            accept=".ico,image/x-icon,image/vnd.microsoft.icon,image/png,image/svg+xml"
            maxBytes={512 * 1024}
            value={branding.faviconDataUrl || null}
            previewClass="h-12 w-12"
            onUpload={async (dataUrl) => {
              await onSaveBranding({ faviconDataUrl: dataUrl });
              notify('Favicon lagret.');
            }}
            onRemove={async () => {
              await onSaveBranding({ faviconDataUrl: null });
              notify('Favicon fjernet.');
            }}
            notify={notify}
          />

          <ImageUploadCard
            title="Logo i e-post"
            description={
              'Brukes av makroen <logo> i e-postmalene. PNG, JPG eller GIF (e-postprogrammer viser ikke SVG). ' +
              'Uten egen e-postlogo brukes hovedlogoen, så sant den ikke er SVG.'
            }
            accept="image/png,image/jpeg,image/gif"
            maxBytes={1024 * 1024}
            value={branding.emailLogoDataUrl || null}
            previewClass="h-16 max-w-[240px]"
            lightBackground
            onUpload={async (dataUrl) => {
              await onSaveBranding({ emailLogoDataUrl: dataUrl });
              notify('E-postlogo lagret.');
            }}
            onRemove={async () => {
              await onSaveBranding({ emailLogoDataUrl: null });
              notify('E-postlogo fjernet.');
            }}
            notify={notify}
          />
        </div>
      )}

      {/* Tab 3: Webhooks & Push Notifications */}
      {activeTab === 'webhooks' && (
        <form onSubmit={handleSaveAllIntegrations} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-white">Webhook-endepunkter</h3>
            <p className="text-xs text-slate-400">
              Legg disse URL-ene inn i Sonarr, Radarr og Plex (Sonarr/Radarr: Settings → Connect → Webhook). Webhook Secret er påkrevd: send den som header{' '}
              <code className="text-slate-200">x-webhook-secret</code> eller legg til{' '}
              <code className="text-slate-200">?secret=&lt;hemmelighet&gt;</code> på URL-en.
            </p>
            <div className="space-y-2.5">
              {(['sonarr', 'radarr', 'plex'] as const).map((src) => {
                const url = `${originUrl}/api/webhooks/${src}`;
                return (
                  <div
                    key={src}
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#0B0F17] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase text-slate-400">{src}</p>
                      <p className="truncate font-mono text-xs text-slate-200">{url}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(src, url)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5 shrink-0 cursor-pointer"
                    >
                      {copiedKey === src ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedKey === src ? t.copied : t.copyToClipboard}</span>
                    </button>
                  </div>
                );
              })}
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Webhook Secret {integrations?.notifications.hasWebhookSecret ? `(${integrations.notifications.maskedWebhookSecret})` : ''}
              </label>
              <input
                type="password"
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
                placeholder="Ny webhook-hemmelighet (valgfri)"
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-white">Android Push (ntfy / UnifiedPush &amp; FCM)</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">ntfy Server URL</label>
                <input
                  type="url"
                  value={ntfyUrl}
                  onChange={(e) => setNtfyUrl(e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">ntfy Topic</label>
                <input
                  type="text"
                  value={ntfyTopic}
                  onChange={(e) => setNtfyTopic(e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:outline-none"
                />
              </div>
              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyApproved}
                    onChange={(e) => setNotifyApproved(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Send pushvarsel når forespørsel blir godkjent
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyAvailable}
                    onChange={(e) => setNotifyAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Send pushvarsel når film/serie blir tilgjengelig i Plex
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fcmEnabled}
                    onChange={(e) => setFcmEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Aktiver valgfri Firebase Cloud Messaging (FCM)
                </label>
              </div>
              {fcmEnabled && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1">FCM Server Key</label>
                  <input
                    type="password"
                    value={fcmKey}
                    onChange={(e) => setFcmKey(e.target.value)}
                    placeholder="Lim inn FCM-nøkkel"
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:outline-none"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
              >
                {t.saveConfig}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestService('ntfy');
                  notify(res.message, res.ok);
                }}
                className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                Test Push (ntfy)
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 4: Plex Users & Quotas */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-400">
            Endringer lagres med en gang. Nye brukere får standardverdiene fra fanen {t.tabSettings}.
          </p>
          {users.length === 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-8 text-center text-sm text-slate-400">
              Ingen brukere ennå.
            </div>
          )}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {users.map((u) => (
              <div key={u.id} className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-white truncate">{u.username}</p>
                    <p className="text-xs text-slate-400 truncate">{u.email || 'Ingen e-postadresse'}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => void onUpdateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' })}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0F17] px-2.5 py-1 text-slate-200 hover:border-white/25 cursor-pointer"
                    >
                      <Shield className="h-3 w-3" style={{ color: u.role === 'admin' ? 'var(--brand-primary)' : undefined }} />
                      {u.role === 'admin' ? t.roleAdmin : t.roleUser}
                    </button>
                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={u.hasPlexServerAccess}
                        onChange={(e) => void onUpdateUser(u.id, { hasPlexServerAccess: e.target.checked })}
                        className="h-4 w-4 accent-[var(--brand-primary)]"
                      />
                      Servertilgang
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(['movie', 'series'] as const).map((type) => {
                    const quota = type === 'movie' ? u.movieQuota : u.tvQuota;
                    const used = type === 'movie' ? u.movieQuotaUsed : u.tvQuotaUsed;
                    return (
                      <div key={type}>
                        <div className="mb-1.5 flex items-baseline justify-between text-xs">
                          <span className="font-medium text-slate-300">{type === 'movie' ? 'Filmkvote' : 'Seriekvote'}</span>
                          <span className="font-mono text-slate-400 tabular-nums">
                            brukt {used}
                            {quota.unlimited ? '' : ` / ${quota.limit}`}
                          </span>
                        </div>
                        <QuotaEditor
                          value={quota}
                          t={t}
                          onChange={(q) => void onUpdateUser(u.id, type === 'movie' ? { movieQuota: q } : { tvQuota: q })}
                        />
                      </div>
                    );
                  })}
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-slate-300">Kan ønske</p>
                  <PermissionEditor value={u.permissions} onChange={(p) => void onUpdateUser(u.id, { permissions: p })} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Operational System Logs */}
      {activeTab === 'logs' && (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
          <div className="divide-y divide-white/[0.06] max-h-[480px] overflow-y-auto font-mono text-xs">
            {logs.map((l) => (
              <div key={l.id} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-2.5">
                <span className="text-slate-500 tabular-nums shrink-0">
                  {new Date(l.createdAt).toLocaleString(undefined, clockOptions())}
                </span>
                <span
                  className={`uppercase font-semibold shrink-0 w-20 ${
                    l.level === 'error'
                      ? 'text-red-400'
                      : l.level === 'warn'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  [{l.source}]
                </span>
                <span className="text-slate-200">{l.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AppVersionFooter info={appInfo} />
    </div>
  );
};

/** Settings card for one Sonarr/Radarr instance (regular or 4K). */
const ArrCard: React.FC<{
  service: ArrServiceKey;
  title: string;
  placeholder: string;
  is4k: boolean;
  view?: ServiceEndpointView;
  form: ArrFormState;
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onChange: (patch: Partial<ArrFormState>) => void;
  onTest: () => Promise<void>;
}> = ({ service, title, placeholder, is4k, view, form, t, requestHeaders, onChange, onTest }) => {
  const [options, setOptions] = useState<ArrOptions | null>(null);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  const loadOptions = async () => {
    setLoadingOptions(true);
    setOptionsError(null);
    try {
      // Uses what is typed in the form, so profiles can be loaded before saving.
      const res = await fetch(`/api/admin/arr/${service}/options`, {
        method: 'POST',
        headers: { ...requestHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: form.url, apiKey: form.apiKey }),
      });
      const body = (await res.json()) as ArrOptions & { error?: string };
      if (!res.ok) throw new Error(body.error || t.errorGeneric);
      setOptions(body);
    } catch (err) {
      setOptionsError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setLoadingOptions(false);
    }
  };

  // Load profiles automatically once the service has been saved with URL and key.
  useEffect(() => {
    if (view?.url && view.hasSecret) void loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view?.url, view?.hasSecret]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-white flex items-center gap-2">
            {title}
            {is4k && (
              <span className="rounded border border-violet-400/40 bg-violet-500/10 px-1.5 text-[10px] font-bold text-violet-300">4K</span>
            )}
          </h3>
          <p className="text-xs text-slate-400">{view?.lastMessage || 'Ikke testet'}</p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="h-4 w-4 accent-[var(--brand-primary)]"
          />
          {t.enabledLabel}
        </label>
      </div>
      {is4k && <p className="text-xs text-slate-400">{t.arr4kHelp}</p>}
      <div className="space-y-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">URL</label>
          <input type="url" value={form.url} onChange={(e) => onChange({ url: e.target.value })} placeholder={placeholder} className={inputClass} />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">API Key {view?.hasSecret ? `(${view.maskedSecret})` : ''}</label>
          <input
            type="password"
            value={form.apiKey}
            onChange={(e) => onChange({ apiKey: e.target.value })}
            placeholder={view?.hasSecret ? t.keepKeyPlaceholder : 'Settings → General → API Key'}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">{t.arrQualityProfile}</label>
            <select
              value={form.qualityProfileId ?? ''}
              onChange={(e) => onChange({ qualityProfileId: e.target.value ? Number(e.target.value) : null })}
              disabled={!options}
              className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2 text-xs text-white focus:outline-none disabled:opacity-50"
            >
              <option value="">{t.arrAutomatic}</option>
              {options?.qualityProfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              {!options && form.qualityProfileId && <option value={form.qualityProfileId}>#{form.qualityProfileId}</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">{t.arrRootFolder}</label>
            <select
              value={form.rootFolder}
              onChange={(e) => onChange({ rootFolder: e.target.value })}
              disabled={!options}
              className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2 text-xs text-white font-mono focus:outline-none disabled:opacity-50"
            >
              <option value="">{t.arrAutomatic}</option>
              {options?.rootFolders.map((f) => (
                <option key={f.path} value={f.path}>
                  {f.path}
                </option>
              ))}
              {!options && form.rootFolder && <option value={form.rootFolder}>{form.rootFolder}</option>}
            </select>
          </div>
        </div>
        {optionsError && <p className="text-xs text-red-300">{optionsError}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void onTest()}
          className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
        >
          {t.testConnection}
        </button>
        <button
          type="button"
          disabled={loadingOptions || !form.url || (!form.apiKey && !view?.hasSecret)}
          onClick={() => void loadOptions()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer disabled:opacity-40"
        >
          {loadingOptions && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {t.arrLoadOptions}
        </button>
      </div>
    </div>
  );
};

/** Number per period, or unlimited. The number is committed when the field loses focus. */
const QuotaEditor: React.FC<{ value: QuotaSetting; t: TranslationDict; onChange: (q: QuotaSetting) => void }> = ({
  value,
  t,
  onChange,
}) => {
  const [limitText, setLimitText] = useState(String(value.limit));
  useEffect(() => setLimitText(String(value.limit)), [value.limit]);

  const commitLimit = () => {
    const n = Math.max(0, Math.min(1000, Math.round(Number(limitText) || 0)));
    setLimitText(String(n));
    if (n !== value.limit) onChange({ ...value, limit: n });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="number"
        min={0}
        max={1000}
        value={limitText}
        disabled={value.unlimited}
        onChange={(e) => setLimitText(e.target.value)}
        onBlur={commitLimit}
        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), commitLimit())}
        className="h-9 w-20 rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2.5 text-sm text-white font-mono tabular-nums focus:border-[var(--brand-primary)] focus:outline-none disabled:opacity-40"
      />
      <select
        value={value.period}
        disabled={value.unlimited}
        onChange={(e) => onChange({ ...value, period: e.target.value as QuotaPeriod })}
        className="h-9 rounded-lg border border-white/[0.1] bg-[#0B0F17] px-2 text-xs text-white focus:outline-none disabled:opacity-40"
      >
        {(['day', 'week', 'month', 'year'] as const).map((p) => (
          <option key={p} value={p}>
            {periodLabel(p, t)}
          </option>
        ))}
      </select>
      <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={value.unlimited}
          onChange={(e) => onChange({ ...value, unlimited: e.target.checked })}
          className="h-4 w-4 accent-[var(--brand-primary)]"
        />
        {t.quotaUnlimited}
      </label>
    </div>
  );
};

const PERMISSION_LABELS: Array<{ key: keyof RequestPermissions; label: string }> = [
  { key: 'series', label: 'TV-serier' },
  { key: 'series4k', label: 'TV-serier 4K' },
  { key: 'movie', label: 'Filmer' },
  { key: 'movie4k', label: 'Filmer 4K' },
];

const PermissionEditor: React.FC<{ value: RequestPermissions; onChange: (p: RequestPermissions) => void }> = ({
  value,
  onChange,
}) => (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
    {PERMISSION_LABELS.map(({ key, label }) => (
      <label
        key={key}
        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs cursor-pointer transition-colors ${
          value[key] ? 'border-[var(--brand-primary)] bg-white/[0.04] text-white' : 'border-white/[0.08] bg-[#0B0F17] text-slate-400'
        }`}
      >
        <input
          type="checkbox"
          checked={value[key]}
          onChange={(e) => onChange({ ...value, [key]: e.target.checked })}
          className="h-4 w-4 accent-[var(--brand-primary)]"
        />
        {label}
      </label>
    ))}
  </div>
);

/** Reads a file as a data URL. Some browsers report .ico files without a type; give them the icon type. */
function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      let dataUrl = String(reader.result || '');
      if (/\.ico$/i.test(file.name)) dataUrl = dataUrl.replace(/^data:[^;]*;/, 'data:image/x-icon;');
      resolve(dataUrl);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** Upload box with preview and a remove button, used for the favicon and the e-mail logo. */
const ImageUploadCard: React.FC<{
  title: string;
  description: string;
  accept: string;
  maxBytes: number;
  value: string | null;
  previewClass: string;
  lightBackground?: boolean;
  onUpload: (dataUrl: string) => Promise<void>;
  onRemove: () => Promise<void>;
  notify: (text: string, ok?: boolean) => void;
}> = ({ title, description, accept, maxBytes, value, previewClass, lightBackground, onUpload, onRemove, notify }) => {
  const [busy, setBusy] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > maxBytes) {
      notify(`Filen er for stor (maks ${Math.round(maxBytes / 1024)} KB).`, false);
      return;
    }
    setBusy(true);
    try {
      await onUpload(await readImageFile(file));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Kunne ikke laste opp filen', false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-4">
      <div>
        <h3 className="font-display text-base font-semibold text-white">{title}</h3>
        <p className="mt-1 text-xs text-slate-400 leading-relaxed">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div
          className={`flex h-24 min-w-24 items-center justify-center rounded-xl border border-white/[0.1] px-4 ${
            lightBackground ? 'bg-white' : 'bg-[#0B0F17]'
          }`}
        >
          {value ? (
            <img src={value} alt={title} className={`${previewClass} object-contain`} />
          ) : (
            <span className={`text-xs ${lightBackground ? 'text-slate-500' : 'text-slate-500'}`}>Ingen</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${busy ? 'opacity-50' : ''}`}
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {value ? 'Bytt bilde' : 'Last opp'}
            <input type="file" accept={accept} onChange={handleFile} disabled={busy} className="hidden" />
          </label>
          {value && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRemove()}
              className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer disabled:opacity-50"
            >
              Fjern
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/** On/off and strength for the logo watermark. The slider saves shortly after you stop moving it. */
const WatermarkCard: React.FC<{
  branding: BrandingConfig;
  onSave: (patch: Partial<BrandingConfig>) => Promise<void>;
  notify: (text: string, ok?: boolean) => void;
}> = ({ branding, onSave, notify }) => {
  const saved = branding.watermark ?? DEFAULT_WATERMARK;
  const [enabled, setEnabled] = useState(saved.enabled);
  const [opacity, setOpacity] = useState(saved.opacity);
  useEffect(() => {
    setEnabled(saved.enabled);
    setOpacity(saved.opacity);
  }, [saved.enabled, saved.opacity]);

  const save = async (next: { enabled: boolean; opacity: number }) => {
    try {
      await onSave({ watermark: next });
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Kunne ikke lagre', false);
    }
  };

  // Save the slider value once it has been still for a moment.
  useEffect(() => {
    if (opacity === saved.opacity) return;
    const timer = setTimeout(() => void save({ enabled, opacity }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opacity]);

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-4 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-white">Logo som vannmerke</h3>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            Viser logoen svakt midt på skjermen på alle sider, også innloggingen. Den står stille mens man blar.
            {!branding.logoDataUrl && ' Last opp en logo først.'}
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              setEnabled(e.target.checked);
              void save({ enabled: e.target.checked, opacity });
            }}
            className="h-4 w-4 accent-[var(--brand-primary)]"
          />
          Vis vannmerke
        </label>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs text-slate-400 shrink-0">Styrke</span>
        <input
          type="range"
          min={1}
          max={30}
          value={opacity}
          disabled={!enabled}
          onChange={(e) => setOpacity(Number(e.target.value))}
          className="flex-1 accent-[var(--brand-primary)] disabled:opacity-40"
        />
        <span className="w-10 text-right font-mono text-xs text-white tabular-nums">{opacity} %</span>
      </div>
    </div>
  );
};

/** Which version the server is running: version, git commit and build date. */
const AppVersionFooter: React.FC<{ info: BootstrapPayload['appInfo'] }> = ({ info }) => {
  const built = info.buildDate
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', ...clockOptions() }).format(new Date(info.buildDate))
    : null;
  return (
    <p className="border-t border-white/[0.08] pt-4 text-center text-xs text-slate-500">
      PlexGuide <span className="font-mono text-slate-300">v{info.version}</span>
      {info.commit && (
        <>
          {' · commit '}
          <a
            href={`https://github.com/Emigrante/plexguide/commit/${info.commit}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-slate-400 hover:text-slate-200 hover:underline"
          >
            {info.commit}
          </a>
        </>
      )}
      {built && <> · bygget {built}</>}
      {!info.buildDate && ' · kjører fra kildekode'}
    </p>
  );
};
