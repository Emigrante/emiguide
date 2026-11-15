import React, { useCallback, useEffect, useState } from 'react';
import type {
  AppNotification,
  BootstrapPayload,
  BrandingConfig,
  DiscoveredPlexServer,
  IntegrationsPublicView,
  LanguageCode,
  MediaItem,
  MediaRequest,
  OperationalLog,
  RequestStatus,
  UserAccount,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import { applyBrandPaletteToDocument } from './utils/paletteExtractor';
import { TopNav, type ActiveView } from './components/TopNav';
import { LibraryView } from './components/LibraryView';
import { MediaDetailModal } from './components/MediaDetailModal';
import { RequestsView } from './components/RequestsView';
import { AdminView } from './components/AdminView';
import { BlueprintStudioView } from './components/BlueprintStudioView';
import { AuthModal } from './components/AuthModal';

const SESSION_STORAGE_KEY = 'medianexus_session_id';
const LANG_STORAGE_KEY = 'medianexus_language';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<ActiveView>('library');
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
    return saved && TRANSLATIONS[saved] ? saved : 'no';
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [ownerClaimed, setOwnerClaimed] = useState<boolean>(true);
  const [discoveredPlexServers, setDiscoveredPlexServers] = useState<DiscoveredPlexServer[]>([]);
  const [branding, setBranding] = useState<BrandingConfig>({
    appName: 'MediaNexus',
    logoDataUrl: null,
    palette: {
      primary: '#E5A00D',
      primaryHover: '#F5B526',
      contrast: '#0B0F17',
      accent: '#38BDF8',
      surfaceTint: 'rgba(229, 160, 13, 0.08)',
    },
    updatedAt: new Date().toISOString(),
  });
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [requests, setRequests] = useState<MediaRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationsPublicView | null>(null);
  const [logs, setLogs] = useState<OperationalLog[]>([]);

  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const authHeaders = useCallback(() => {
    const sid = localStorage.getItem(SESSION_STORAGE_KEY);
    return {
      'Content-Type': 'application/json',
      ...(sid ? { 'x-session-id': sid } : {}),
    };
  }, []);

  const fetchBootstrap = useCallback(async (loggedOut = false) => {
    try {
      const sid = localStorage.getItem(SESSION_STORAGE_KEY);
      const res = await fetch('/api/bootstrap', {
        headers: {
          ...(sid ? { 'x-session-id': sid } : {}),
          ...(loggedOut ? { 'x-logged-out': '1' } : {}),
        },
      });
      if (!res.ok) return;
      const data = (await res.json()) as BootstrapPayload;
      setCurrentUser(data.currentUser);
      setOwnerClaimed(data.ownerClaimed);
      setDiscoveredPlexServers(data.discoveredPlexServers || []);
      setBranding(data.branding);
      applyBrandPaletteToDocument(data.branding.palette);
      setMedia(data.media);
      setRequests(data.requests);
      setNotifications(data.notifications);
      setUsers(data.users);
      setIntegrations(data.integrations);
      setLogs(data.logs);
      if (data.currentUser?.language && !localStorage.getItem(LANG_STORAGE_KEY)) {
        setLanguage(data.currentUser.language);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBootstrap();
  }, [fetchBootstrap]);

  const t = TRANSLATIONS[language] || TRANSLATIONS.no;

  const handleChangeLanguage = async (newLang: LanguageCode) => {
    setLanguage(newLang);
    localStorage.setItem(LANG_STORAGE_KEY, newLang);
    document.documentElement.lang = newLang;
    if (currentUser) {
      await fetch('/api/user/language', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ language: newLang }),
      });
    }
  };

  const handleDemoLogin = async (role: 'admin' | 'user') => {
    const res = await fetch('/api/auth/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    const data = (await res.json()) as { sessionId?: string; user?: UserAccount };
    if (data.sessionId) {
      localStorage.setItem(SESSION_STORAGE_KEY, data.sessionId);
      await fetchBootstrap();
      if (role !== 'admin' && activeView === 'admin') {
        setActiveView('library');
      }
    }
  };

  const handlePlexAuthSuccess = async (sessionId: string) => {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    await fetchBootstrap();
    showToast(t.plexAccessGranted);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', headers: authHeaders() });
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    if (activeView === 'admin') setActiveView('library');
    await fetchBootstrap(true);
  };

  const handleAddDiscoverTitle = async (payload: {
    title: string;
    type: 'movie' | 'series';
    year: number;
    overview: string;
    premiereType?: 'series_premiere' | 'season_premiere' | null;
  }) => {
    const res = await fetch('/api/media/discover', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) return;
    const item = (await res.json()) as MediaItem;
    setMedia((prev) => [item, ...prev]);
    setSelectedMedia(item);
  };

  const handleSubmitRequest = async (mediaId: string, seasons?: number[]) => {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ mediaId, seasons }),
    });
    const data = (await res.json()) as {
      request?: MediaRequest;
      user?: UserAccount;
      error?: string;
    };
    if (!res.ok || !data.request) {
      throw new Error(data.error || 'Could not create request');
    }
    setRequests((prev) => [data.request!, ...prev]);
    if (data.user) setCurrentUser(data.user);
    await fetchBootstrap();
    showToast(`${t.requestAlreadySent}: ${data.request.mediaTitle}`);
  };

  const handleUpdateRequestStatus = async (requestId: string, status: RequestStatus) => {
    const res = await fetch(`/api/admin/requests/${requestId}/status`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return;
    await fetchBootstrap();
    showToast(
      status === 'available'
        ? `${t.statusAvailable} — pushvarsel sendt`
        : `${t.statusApproved} — pushvarsel sendt`
    );
  };

  const handleMarkNotificationsRead = async () => {
    await fetch('/api/notifications/read', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({}),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSaveIntegrations = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/admin/integrations', {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchBootstrap();
    }
  };

  const handleTestService = async (service: 'plex' | 'overseerr' | 'sonarr' | 'radarr' | 'ntfy') => {
    const res = await fetch(`/api/admin/integrations/${service}/test`, {
      method: 'POST',
      headers: authHeaders(),
    });
    const data = (await res.json()) as { ok: boolean; message: string; integrations?: IntegrationsPublicView };
    if (data.integrations) setIntegrations(data.integrations);
    return { ok: data.ok, message: data.message };
  };

  const handleRunSync = async () => {
    const res = await fetch('/api/admin/sync', {
      method: 'POST',
      headers: authHeaders(),
    });
    if (res.ok) {
      await fetchBootstrap();
    }
  };

  const handleSaveBranding = async (patch: Partial<BrandingConfig>) => {
    const res = await fetch('/api/admin/branding', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const updated = (await res.json()) as BrandingConfig;
      setBranding(updated);
      applyBrandPaletteToDocument(updated.palette);
    }
  };

  const handleUpdateUser = async (userId: string, patch: Partial<UserAccount>) => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchBootstrap();
    }
  };

  const handleSelectPlexServer = async (machineIdentifier: string, connectionUri: string) => {
    const res = await fetch('/api/admin/plex/select-server', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ machineIdentifier, connectionUri }),
    });
    if (res.ok) {
      await fetchBootstrap();
    }
  };

  const handleResetFreshSetup = async () => {
    const res = await fetch('/api/admin/setup/reset', {
      method: 'POST',
      headers: authHeaders(),
    });
    if (res.ok) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setActiveView('library');
      await fetchBootstrap(true);
      setAuthModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      <TopNav
        branding={branding}
        activeView={activeView}
        onSelectView={setActiveView}
        currentUser={currentUser}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        notifications={notifications}
        onMarkNotificationsRead={() => void handleMarkNotificationsRead()}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onLogout={() => void handleLogout()}
        t={t}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {!loading && !ownerClaimed && !currentUser && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-5 py-4">
            <div className="space-y-1">
              <p className="font-display text-sm font-bold text-white">
                Klar for førstegangsoppsett — koble til din egen Plex-konto
              </p>
              <p className="text-xs text-amber-100/90">
                Denne Docker-instansen har ingen administrator ennå. Første Plex-bruker som logger inn blir Admin og
                velger sin egen Plex-server.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-lg px-4 py-2 text-xs font-semibold shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
            >
              {t.signInPlex}
            </button>
          </div>
        )}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] rounded-xl border border-white/[0.06] bg-[#131924] animate-pulse"
              />
            ))}
          </div>
        ) : activeView === 'library' ? (
          <LibraryView
            media={media}
            requests={requests}
            currentUser={currentUser}
            language={language}
            serverName={branding.serverName}
            t={t}
            onSelectMedia={setSelectedMedia}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onOpenAdmin={() => setActiveView('admin')}
            onAddDiscoverTitle={handleAddDiscoverTitle}
          />
        ) : activeView === 'requests' ? (
          <RequestsView
            requests={requests}
            notifications={notifications}
            currentUser={currentUser}
            language={language}
            t={t}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onMarkAllRead={handleMarkNotificationsRead}
          />
        ) : activeView === 'blueprint' ? (
          <BlueprintStudioView
            branding={branding}
            media={media}
            currentUser={currentUser}
            language={language}
            t={t}
          />
        ) : (
          <AdminView
            integrations={integrations}
            discoveredPlexServers={discoveredPlexServers}
            ownerClaimed={ownerClaimed}
            branding={branding}
            users={users}
            logs={logs}
            t={t}
            onSaveIntegrations={handleSaveIntegrations}
            onSelectPlexServer={handleSelectPlexServer}
            onResetFreshSetup={handleResetFreshSetup}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onTestService={handleTestService}
            onRunSync={handleRunSync}
            onSaveBranding={handleSaveBranding}
            onUpdateUser={handleUpdateUser}
          />
        )}
      </main>

      {selectedMedia && (
        <MediaDetailModal
          item={selectedMedia}
          existingRequest={requests.find((r) => r.mediaId === selectedMedia.id && r.status !== 'declined')}
          currentUser={currentUser}
          language={language}
          serverName={branding.serverName}
          t={t}
          onClose={() => setSelectedMedia(null)}
          onSubmitRequest={handleSubmitRequest}
          onOpenAuthModal={() => {
            setSelectedMedia(null);
            setAuthModalOpen(true);
          }}
        />
      )}

      {authModalOpen && (
        <AuthModal
          t={t}
          currentUser={currentUser}
          ownerClaimed={ownerClaimed}
          hasDemoUsers={!import.meta.env.PROD && !ownerClaimed && currentUser !== null}
          onClose={() => setAuthModalOpen(false)}
          onDemoLogin={handleDemoLogin}
          onPlexAuthSuccess={(sid) => void handlePlexAuthSuccess(sid)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-white/15 bg-[#131924] px-4 py-3 text-xs font-medium text-white shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
