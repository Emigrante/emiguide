import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Palette,
  RefreshCw,
  RotateCcw,
  Server,
  Shield,
  Terminal,
  Upload,
  Users,
  Webhook,
} from 'lucide-react';
import type {
  BrandingConfig,
  DiscoveredPlexServer,
  IntegrationsPublicView,
  OperationalLog,
  UserAccount,
} from '../types';
import { formatServerText, type TranslationDict } from '../i18n/translations';
import { extractPaletteFromImageDataUrl } from '../utils/paletteExtractor';

interface AdminViewProps {
  integrations: IntegrationsPublicView | null;
  discoveredPlexServers: DiscoveredPlexServer[];
  ownerClaimed: boolean;
  branding: BrandingConfig;
  users: UserAccount[];
  logs: OperationalLog[];
  t: TranslationDict;
  onSaveIntegrations: (payload: Record<string, unknown>) => Promise<void>;
  onSelectPlexServer: (machineIdentifier: string, connectionUri: string) => Promise<void>;
  onResetFreshSetup: () => Promise<void>;
  onOpenAuthModal: () => void;
  onTestService: (service: 'plex' | 'overseerr' | 'sonarr' | 'radarr' | 'ntfy') => Promise<{ ok: boolean; message: string }>;
  onRunSync: () => Promise<void>;
  onSaveBranding: (branding: Partial<BrandingConfig>) => Promise<void>;
  onUpdateUser: (userId: string, patch: Partial<UserAccount>) => Promise<void>;
}

type AdminTab = 'integrations' | 'branding' | 'webhooks' | 'users' | 'logs';

export const AdminView: React.FC<AdminViewProps> = ({
  integrations,
  discoveredPlexServers,
  ownerClaimed,
  branding,
  users,
  logs,
  t,
  onSaveIntegrations,
  onSelectPlexServer,
  onResetFreshSetup,
  onOpenAuthModal,
  onTestService,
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
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Integration form states
  const [plexUrl, setPlexUrl] = useState(integrations?.plex.url || '');
  const [plexKey, setPlexKey] = useState('');
  const [plexEnabled, setPlexEnabled] = useState(integrations?.plex.enabled ?? false);
  const [plexServerName, setPlexServerName] = useState(String(integrations?.plex.extra?.serverName || 'Min Plex-server'));
  const [plexMachineId, setPlexMachineId] = useState(String(integrations?.plex.extra?.machineIdentifier || ''));
  const [plexClientId, setPlexClientId] = useState(String(integrations?.plex.extra?.clientId || ''));

  useEffect(() => {
    if (!integrations?.plex) return;
    setPlexUrl(integrations.plex.url || '');
    setPlexEnabled(integrations.plex.enabled);
    setPlexServerName(String(integrations.plex.extra?.serverName || ''));
    setPlexMachineId(String(integrations.plex.extra?.machineIdentifier || ''));
    setPlexClientId(String(integrations.plex.extra?.clientId || ''));
  }, [integrations?.plex]);

  const [overseerrUrl, setOverseerrUrl] = useState(integrations?.overseerr.url || '');
  const [overseerrKey, setOverseerrKey] = useState('');
  const [overseerrEnabled, setOverseerrEnabled] = useState(integrations?.overseerr.enabled ?? false);
  const [defaultMovieQuota, setDefaultMovieQuota] = useState(Number(integrations?.overseerr.extra?.defaultMovieQuota ?? 5));
  const [defaultTvQuota, setDefaultTvQuota] = useState(Number(integrations?.overseerr.extra?.defaultTvQuota ?? 3));

  const [sonarrUrl, setSonarrUrl] = useState(integrations?.sonarr.url || '');
  const [sonarrKey, setSonarrKey] = useState('');
  const [sonarrEnabled, setSonarrEnabled] = useState(integrations?.sonarr.enabled ?? false);
  const [sonarrRoot, setSonarrRoot] = useState(String(integrations?.sonarr.extra?.rootFolder || '/tv'));

  const [radarrUrl, setRadarrUrl] = useState(integrations?.radarr.url || '');
  const [radarrKey, setRadarrKey] = useState('');
  const [radarrEnabled, setRadarrEnabled] = useState(integrations?.radarr.enabled ?? false);
  const [radarrRoot, setRadarrRoot] = useState(String(integrations?.radarr.extra?.rootFolder || '/movies'));

  // Notifications & Webhooks
  const [ntfyUrl, setNtfyUrl] = useState(integrations?.notifications.ntfyUrl || 'https://ntfy.sh');
  const [ntfyTopic, setNtfyTopic] = useState(integrations?.notifications.ntfyTopic || 'medianexus-alerts');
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
    setStatusNotice(null);
    try {
      await onSaveIntegrations({
        plex: {
          enabled: plexEnabled,
          url: plexUrl,
          ...(plexKey ? { apiKey: plexKey } : {}),
          serverName: plexServerName,
          machineIdentifier: plexMachineId,
          clientId: plexClientId,
        },
        overseerr: {
          enabled: overseerrEnabled,
          url: overseerrUrl,
          ...(overseerrKey ? { apiKey: overseerrKey } : {}),
          defaultMovieQuota,
          defaultTvQuota,
        },
        sonarr: {
          enabled: sonarrEnabled,
          url: sonarrUrl,
          ...(sonarrKey ? { apiKey: sonarrKey } : {}),
          rootFolder: sonarrRoot,
        },
        radarr: {
          enabled: radarrEnabled,
          url: radarrUrl,
          ...(radarrKey ? { apiKey: radarrKey } : {}),
          rootFolder: radarrRoot,
        },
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
      setOverseerrKey('');
      setSonarrKey('');
      setRadarrKey('');
      setFcmKey('');
      setWebhookSecret('');
      setStatusNotice('Konfigurasjon lagret og kryptert på server.');
    } finally {
      setSaving(false);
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
      setStatusNotice(`Fargepalett utledet automatisk fra ${file.name} (${extracted.primary})`);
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
    setAppName('MediaNexus');
    setServerName('Plex');
    await onSaveBranding({
      appName: 'MediaNexus',
      serverName: 'Plex',
      logoDataUrl: null,
      palette: defaultPalette,
    });
    setStatusNotice('Standard branding gjenopprettet.');
  };

  const tabs: Array<{ id: AdminTab; label: string; Icon: React.FC<{ className?: string }> }> = [
    { id: 'integrations', label: t.tabIntegrations, Icon: Server },
    { id: 'branding', label: t.tabBranding, Icon: Palette },
    { id: 'webhooks', label: t.tabWebhooks, Icon: Webhook },
    { id: 'users', label: t.tabUsers, Icon: Users },
    { id: 'logs', label: t.tabLogs, Icon: Terminal },
  ];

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
              setStatusNotice('Synkronisering fullført.');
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

      {statusNotice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200">
          {statusNotice}
        </div>
      )}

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
          {/* Self-hosted server configuration guide */}
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">Koble til din egen medie-stack</p>
              <p className="text-xs text-slate-400">
                1. Hent eller velg din Plex-server · 2. Legg inn Overseerr/Sonarr/Radarr URL og API-nøkkel · 3. Klikk{' '}
                <span className="text-slate-200 font-medium">{t.saveConfig}</span> og{' '}
                <span className="text-slate-200 font-medium">{t.syncNow}</span>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs shrink-0">
              <span className={integrations?.plex.url ? 'text-emerald-400' : 'text-slate-400'}>
                Plex: {integrations?.plex.url ? 'Konfigurert' : 'Venter'}
              </span>
              <span className={integrations?.overseerr.url ? 'text-emerald-400' : 'text-slate-400'}>
                Overseerr: {integrations?.overseerr.url ? 'Konfigurert' : 'Valgfri'}
              </span>
              <span className={integrations?.sonarr.url || integrations?.radarr.url ? 'text-emerald-400' : 'text-slate-400'}>
                Sonarr/Radarr: {integrations?.sonarr.url || integrations?.radarr.url ? 'Konfigurert' : 'Valgfri'}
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
                  Aktiv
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
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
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
                    placeholder={integrations?.plex.hasSecret ? 'La stå tom for å beholde nøkkel' : 'Lim inn Plex-token'}
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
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
                  <label className="block text-xs text-slate-400 mb-1">
                    PLEX_CLIENT_ID (auto-generert per Docker-installasjon)
                  </label>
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
                          typeof crypto !== 'undefined' && crypto.randomUUID
                            ? crypto.randomUUID()
                            : `medianexus-${Date.now()}`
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
                                    setStatusNotice(`Valgte Plex-server "${srv.name}" (${chosenUri})`);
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
                    const res = await onTestService('plex');
                    setStatusNotice(`Plex: ${res.message}`);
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

            {/* Overseerr / Seerr */}
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Overseerr / Seerr</h3>
                  <p className="text-xs text-slate-400">{integrations?.overseerr.lastMessage || 'Ikke testet'}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overseerrEnabled}
                    onChange={(e) => setOverseerrEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Aktiv
                </label>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Overseerr URL</label>
                  <input
                    type="url"
                    value={overseerrUrl}
                    onChange={(e) => setOverseerrUrl(e.target.value)}
                    placeholder="http://overseerr:5055"
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    API Key {integrations?.overseerr.hasSecret ? `(${integrations.overseerr.maskedSecret})` : ''}
                  </label>
                  <input
                    type="password"
                    value={overseerrKey}
                    onChange={(e) => setOverseerrKey(e.target.value)}
                    placeholder={integrations?.overseerr.hasSecret ? 'La stå tom for å beholde nøkkel' : 'Lim inn Overseerr API-nøkkel'}
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Standard filmkvote</label>
                    <input
                      type="number"
                      value={defaultMovieQuota}
                      onChange={(e) => setDefaultMovieQuota(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Standard seriekvote</label>
                    <input
                      type="number"
                      value={defaultTvQuota}
                      onChange={(e) => setDefaultTvQuota(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestService('overseerr');
                  setStatusNotice(`Overseerr: ${res.message}`);
                }}
                className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                {t.testConnection}
              </button>
            </div>

            {/* Sonarr */}
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Sonarr (TV-serier)</h3>
                  <p className="text-xs text-slate-400">{integrations?.sonarr.lastMessage || 'Ikke testet'}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sonarrEnabled}
                    onChange={(e) => setSonarrEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Aktiv
                </label>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Sonarr URL</label>
                  <input
                    type="url"
                    value={sonarrUrl}
                    onChange={(e) => setSonarrUrl(e.target.value)}
                    placeholder="http://sonarr:8989"
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    API Key {integrations?.sonarr.hasSecret ? `(${integrations.sonarr.maskedSecret})` : ''}
                  </label>
                  <input
                    type="password"
                    value={sonarrKey}
                    onChange={(e) => setSonarrKey(e.target.value)}
                    placeholder={integrations?.sonarr.hasSecret ? 'La stå tom for å beholde nøkkel' : 'Lim inn Sonarr API-nøkkel'}
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Root Folder</label>
                  <input
                    type="text"
                    value={sonarrRoot}
                    onChange={(e) => setSonarrRoot(e.target.value)}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestService('sonarr');
                  setStatusNotice(`Sonarr: ${res.message}`);
                }}
                className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                {t.testConnection}
              </button>
            </div>

            {/* Radarr */}
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Radarr (Filmer)</h3>
                  <p className="text-xs text-slate-400">{integrations?.radarr.lastMessage || 'Ikke testet'}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={radarrEnabled}
                    onChange={(e) => setRadarrEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  Aktiv
                </label>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Radarr URL</label>
                  <input
                    type="url"
                    value={radarrUrl}
                    onChange={(e) => setRadarrUrl(e.target.value)}
                    placeholder="http://radarr:7878"
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    API Key {integrations?.radarr.hasSecret ? `(${integrations.radarr.maskedSecret})` : ''}
                  </label>
                  <input
                    type="password"
                    value={radarrKey}
                    onChange={(e) => setRadarrKey(e.target.value)}
                    placeholder={integrations?.radarr.hasSecret ? 'La stå tom for å beholde nøkkel' : 'Lim inn Radarr API-nøkkel'}
                    className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Root Folder</label>
                  <input
                    type="text"
                    value={radarrRoot}
                    onChange={(e) => setRadarrRoot(e.target.value)}
                    className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-xs text-white font-mono focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await onTestService('radarr');
                  setStatusNotice(`Radarr: ${res.message}`);
                }}
                className="rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                {t.testConnection}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#131924] p-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">
                Universell Docker-installasjon ·{' '}
                <span className={ownerClaimed ? 'text-emerald-400' : 'text-amber-300'}>
                  {ownerClaimed
                    ? 'Eier koblet via Plex OAuth'
                    : 'Ikke låst (første Plex-innlogging blir Admin)'}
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
                    Avbryt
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
                    setStatusNotice(`Branding og servernavn lagret ("${formatServerText(t.heroSpotlightLabel, serverName)}").`);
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
                    setStatusNotice(`Servernavn lagret: "${formatServerText(t.heroSpotlightLabel, serverName)}"`);
                  }}
                  className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.05] cursor-pointer"
                >
                  {t.saveConfig}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Forsidetekst:{' '}
                <span className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
                  {formatServerText(t.heroSpotlightLabel, serverName)}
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
                  {t.requestViaOverseerr}
                </span>
                <span
                  className="rounded-lg border px-4 py-2 text-xs font-medium"
                  style={{ borderColor: previewPalette.accent, color: previewPalette.accent }}
                >
                  {t.heroViewDetails}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Webhooks & Push Notifications */}
      {activeTab === 'webhooks' && (
        <form onSubmit={handleSaveAllIntegrations} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#131924] p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-white">Webhook-endepunkter</h3>
            <p className="text-xs text-slate-400">
              Legg disse URL-ene inn i Overseerr, Sonarr, Radarr og Plex. Webhook Secret er påkrevd: send den som header{' '}
              <code className="text-slate-200">x-webhook-secret</code> eller legg til{' '}
              <code className="text-slate-200">?secret=&lt;hemmelighet&gt;</code> på URL-en.
            </p>
            <div className="space-y-2.5">
              {(['overseerr', 'sonarr', 'radarr', 'plex'] as const).map((src) => {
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
                  setStatusNotice(res.message);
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
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Plex-bruker</th>
                <th className="px-4 py-3 font-medium">Rolle</th>
                <th className="px-4 py-3 font-medium">Servertilgang</th>
                <th className="px-4 py-3 font-medium text-right">Filmkvote</th>
                <th className="px-4 py-3 font-medium text-right">Seriekvote</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{u.username}</p>
                    <p className="text-slate-400">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0B0F17] px-2.5 py-1 text-slate-200 hover:border-white/25 cursor-pointer"
                    >
                      <Shield className="h-3 w-3" style={{ color: u.role === 'admin' ? 'var(--brand-primary)' : undefined }} />
                      {u.role === 'admin' ? t.roleAdmin : t.roleUser}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={u.hasPlexServerAccess}
                      onChange={(e) =>
                        void onUpdateUser(u.id, { hasPlexServerAccess: e.target.checked })
                      }
                      className="h-4 w-4 accent-[var(--brand-primary)]"
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200">
                    {u.movieQuotaUsed} /{' '}
                    <input
                      type="number"
                      value={u.movieQuotaLimit}
                      onChange={(e) =>
                        void onUpdateUser(u.id, { movieQuotaLimit: Number(e.target.value) })
                      }
                      className="w-14 rounded border border-white/10 bg-[#0B0F17] px-2 py-1 text-right text-white"
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-200">
                    {u.tvQuotaUsed} /{' '}
                    <input
                      type="number"
                      value={u.tvQuotaLimit}
                      onChange={(e) =>
                        void onUpdateUser(u.id, { tvQuotaLimit: Number(e.target.value) })
                      }
                      className="w-14 rounded border border-white/10 bg-[#0B0F17] px-2 py-1 text-right text-white"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 5: Operational System Logs */}
      {activeTab === 'logs' && (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
          <div className="divide-y divide-white/[0.06] max-h-[480px] overflow-y-auto font-mono text-xs">
            {logs.map((l) => (
              <div key={l.id} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-2.5">
                <span className="text-slate-500 tabular-nums shrink-0">
                  {new Date(l.createdAt).toLocaleString()}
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
    </div>
  );
};
