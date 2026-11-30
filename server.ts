import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import type {
  BrandingConfig,
  LanguageCode,
  MediaItem,
  MediaRequest,
  PremiereType,
  RequestStatus,
  UserAccount,
} from './src/types.ts';
import { decryptSecret, encryptSecret, generateToken, secretsMatch } from './server/crypto.ts';
import {
  createNotificationForRequestEvent,
  createPlexAuthPin,
  dispatchNtfyNotification,
  forwardRequestToOverseerr,
  pollPlexAuthPin,
  runFullIntegrationSync,
  testServiceConnection,
} from './server/integrations.ts';
import {
  appendLog,
  loadStore,
  resetStoreToFreshSetup,
  saveStore,
  toPublicDiscoveredServers,
  toPublicIntegrations,
  type StoredDatabase,
} from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const VALID_LANGS: LanguageCode[] = ['no', 'sv', 'da', 'de', 'fr', 'es', 'en'];

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      result[k] = v;
    }
  }
  return result;
}

function getSessionUser(req: Request, db: StoredDatabase): UserAccount | null {
  const headerSid = req.header('x-session-id');
  const cookies = parseCookies(req.headers.cookie);
  const sid = headerSid || cookies['medianexus_sid'];
  if (!sid) return null;
  const session = db.sessions[sid];
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) || null;
}

function setSessionCookie(res: Response, sid: string): void {
  res.cookie('medianexus_sid', sid, {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/branding', (_req, res) => {
    const db = loadStore();
    res.json(db.branding);
  });

  app.get('/api/bootstrap', (req, res) => {
    const db = loadStore();
    let currentUser = getSessionUser(req, db);
    // Only auto-select a demo profile in local non-production preview before an owner claims the instance
    const explicitLogout = req.header('x-logged-out') === '1';
    if (!IS_PROD && !db.ownerPlexId && !currentUser && !explicitLogout && req.query.auto !== '0') {
      currentUser = db.users.find((u) => u.role === 'admin') || db.users[0] || null;
    }

    const isAdmin = currentUser?.role === 'admin';
    const hidePrivateCatalog = !currentUser && (IS_PROD || Boolean(db.ownerPlexId));
    const userNotifications = currentUser
      ? db.notifications.filter((n) => n.userId === currentUser!.id || isAdmin)
      : [];

    res.json({
      currentUser,
      ownerClaimed: Boolean(db.ownerPlexId),
      discoveredPlexServers: isAdmin ? toPublicDiscoveredServers(db) : [],
      branding: db.branding,
      media: hidePrivateCatalog ? [] : db.media,
      requests: isAdmin
        ? db.requests
        : currentUser
        ? db.requests.filter((r) => r.userId === currentUser!.id)
        : [],
      notifications: userNotifications,
      users: isAdmin ? db.users : [],
      integrations: isAdmin ? toPublicIntegrations(db) : null,
      logs: isAdmin ? db.logs.slice(0, 40) : [],
    });
  });

  app.get('/api/plex/thumb', async (req, res) => {
    const thumbPath = String(req.query.path || '');
    if (!thumbPath.startsWith('/library/')) {
      res.status(400).json({ error: 'Invalid Plex thumb path' });
      return;
    }
    const db = loadStore();
    const baseUrl = db.integrations.plex.url.trim().replace(/\/+$/, '');
    const token = decryptSecret(db.integrations.plex.secretEncrypted);
    if (!baseUrl || !token) {
      res.status(404).end();
      return;
    }
    try {
      const upstream = await fetch(`${baseUrl}${thumbPath}`, {
        headers: { 'X-Plex-Token': token },
      });
      if (!upstream.ok) {
        res.status(upstream.status).end();
        return;
      }
      const contentType = upstream.headers.get('content-type') || 'image/jpeg';
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buf);
    } catch {
      res.status(502).end();
    }
  });

  // --- Plex PIN OAuth Flow ---
  app.post('/api/auth/plex/pin', async (_req, res) => {
    try {
      const db = loadStore();
      const pin = await createPlexAuthPin(db);
      res.json(pin);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Kunne ikke opprette Plex PIN',
      });
    }
  });

  app.get('/api/auth/plex/pin/:pinId', async (req, res) => {
    const pinId = Number(req.params.pinId);
    if (!Number.isFinite(pinId)) {
      res.status(400).json({ error: 'Invalid pinId' });
      return;
    }
    const db = loadStore();
    try {
      const result = await pollPlexAuthPin(pinId, db);
      if (!result.authenticated || !result.user) {
        res.json({ authenticated: false });
        return;
      }

      const isFirstOwnerClaim = !db.ownerPlexId;
      const isOwner = db.ownerPlexId === result.user.plexId;

      if (!isFirstOwnerClaim && !isOwner && !result.user.hasServerAccess) {
        appendLog(db, 'warn', 'auth', `Denied Plex login for ${result.user.username} (no server access).`);
        saveStore(db);
        res.status(403).json({
          authenticated: false,
          error: 'Brukeren har ikke tilgang til konfigurert Plex-server.',
        });
        return;
      }

      if (isFirstOwnerClaim) {
        db.ownerPlexId = result.user.plexId;
        db.discoveredPlexServers = result.discoveredServers || [];
        // Auto-populate the admin's first owned Plex server if none is configured yet
        if (!db.integrations.plex.secretEncrypted && db.discoveredPlexServers.length > 0) {
          const preferred =
            db.discoveredPlexServers.find((s) => s.owned) || db.discoveredPlexServers[0];
          const preferredConn =
            preferred.connections.find((c) => !c.relay && c.uri.startsWith('https://')) ||
            preferred.connections.find((c) => !c.relay) ||
            preferred.connections[0];
          db.integrations.plex.enabled = true;
          db.integrations.plex.url = preferredConn?.uri || db.integrations.plex.url;
          db.integrations.plex.extra.serverName = preferred.name;
          db.branding.serverName = preferred.name;
          db.branding.updatedAt = new Date().toISOString();
          db.integrations.plex.extra.machineIdentifier = preferred.machineIdentifier;
          if (preferred.accessTokenEncrypted) {
            db.integrations.plex.secretEncrypted = preferred.accessTokenEncrypted;
          }
        }
        appendLog(
          db,
          'info',
          'auth',
          `First Plex admin claimed this instance: ${result.user.username} (${result.user.plexId}).`
        );
      } else if (isOwner) {
        db.discoveredPlexServers = result.discoveredServers || [];
      }

      let user = db.users.find(
        (u) => u.plexId === result.user!.plexId || u.username.toLowerCase() === result.user!.username.toLowerCase()
      );
      if (!user) {
        const defaultMovieQuota = Number(db.integrations.overseerr.extra?.defaultMovieQuota || 5);
        const defaultTvQuota = Number(db.integrations.overseerr.extra?.defaultTvQuota || 3);
        user = {
          id: `usr-${Date.now()}`,
          plexId: result.user.plexId,
          username: result.user.username,
          email: result.user.email,
          avatarInitials: result.user.username.slice(0, 2).toUpperCase(),
          role: isFirstOwnerClaim || isOwner || db.users.length === 0 ? 'admin' : 'user',
          hasPlexServerAccess: true,
          language: 'no',
          movieQuotaLimit: defaultMovieQuota,
          movieQuotaUsed: 0,
          tvQuotaLimit: defaultTvQuota,
          tvQuotaUsed: 0,
          lastLoginAt: new Date().toISOString(),
        };
        db.users.push(user);
      } else {
        user.plexId = result.user.plexId;
        if (isFirstOwnerClaim || isOwner) {
          user.role = 'admin';
        }
        user.hasPlexServerAccess = true;
        user.lastLoginAt = new Date().toISOString();
      }

      const sid = generateToken(24);
      db.sessions[sid] = { userId: user.id, createdAt: new Date().toISOString() };
      appendLog(db, 'info', 'auth', `Plex user ${user.username} (${user.role}) authenticated via Plex OAuth.`);
      saveStore(db);

      setSessionCookie(res, sid);
      res.json({ authenticated: true, sessionId: sid, user, ownerClaimed: true });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Plex auth poll error' });
    }
  });

  app.post('/api/auth/demo', (req, res) => {
    const db = loadStore();
    if (IS_PROD || db.ownerPlexId) {
      res.status(403).json({ error: 'Demo-innlogging er deaktivert. Logg inn med din Plex-konto.' });
      return;
    }
    const { userId, role } = req.body as { userId?: string; role?: 'admin' | 'user' };
    let user: UserAccount | undefined;
    if (userId) {
      user = db.users.find((u) => u.id === userId);
    } else if (role) {
      user = db.users.find((u) => u.role === role);
    }
    if (!user) {
      user = db.users[0];
    }
    if (!user) {
      res.status(404).json({ error: 'Ingen bruker funnet' });
      return;
    }
    if (!user.hasPlexServerAccess) {
      res.status(403).json({ error: 'Bruker har ikke Plex-servertilgang' });
      return;
    }
    user.lastLoginAt = new Date().toISOString();
    const sid = generateToken(24);
    db.sessions[sid] = { userId: user.id, createdAt: new Date().toISOString() };
    appendLog(db, 'info', 'auth', `Active session switched to ${user.username} (${user.role}).`);
    saveStore(db);
    setSessionCookie(res, sid);
    res.json({ sessionId: sid, user });
  });

  app.post('/api/auth/logout', (req, res) => {
    const db = loadStore();
    const headerSid = req.header('x-session-id');
    const cookies = parseCookies(req.headers.cookie);
    const sid = headerSid || cookies['medianexus_sid'];
    if (sid && db.sessions[sid]) {
      delete db.sessions[sid];
      saveStore(db);
    }
    res.clearCookie('medianexus_sid');
    res.json({ ok: true });
  });

  app.patch('/api/user/language', (req, res) => {
    const db = loadStore();
    const user = getSessionUser(req, db);
    const { language } = req.body as { language?: LanguageCode };
    if (!language || !VALID_LANGS.includes(language)) {
      res.status(400).json({ error: 'Ugyldig språkkode' });
      return;
    }
    if (user) {
      user.language = language;
      saveStore(db);
    }
    res.json({ language });
  });

  // --- Media & Overseerr Request Routes ---
  app.get('/api/media', (req, res) => {
    const db = loadStore();
    const q = String(req.query.q || '').trim().toLowerCase();
    const type = String(req.query.type || 'all');
    const premiere = String(req.query.premiere || 'all');
    const availability = String(req.query.availability || 'all');

    const items = db.media.filter((item) => {
      if (type !== 'all' && item.type !== type) return false;
      if (premiere !== 'all' && item.premiereType !== premiere) return false;
      if (availability !== 'all' && item.availability !== availability) return false;
      if (q) {
        const hay = `${item.title} ${item.originalTitle || ''} ${item.genres.join(' ')} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    res.json(items);
  });

  app.post('/api/media/discover', (req, res) => {
    const db = loadStore();
    const user = getSessionUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'Krever innlogging' });
      return;
    }
    const { title, type, year, overview, premiereType } = req.body as {
      title?: string;
      type?: 'movie' | 'series';
      year?: number;
      overview?: string;
      premiereType?: PremiereType;
    };
    if (!title || !title.trim()) {
      res.status(400).json({ error: 'Tittel må fylles ut' });
      return;
    }
    const cleanType = type === 'series' ? 'series' : 'movie';
    const validPremiere: PremiereType =
      cleanType === 'series' && (premiereType === 'series_premiere' || premiereType === 'season_premiere')
        ? premiereType
        : null;
    const newItem: MediaItem = {
      id: `med-${Date.now()}`,
      tmdbId: Math.floor(100000 + Math.random() * 899999),
      type: cleanType,
      ...(validPremiere ? { premiereType: validPremiere, premiereDate: new Date().toISOString() } : {}),
      title: title.trim(),
      year: Number(year) || new Date().getFullYear(),
      genres: cleanType === 'series' ? ['Drama', 'Thriller'] : ['Drama', 'Sci-Fi'],
      runtimeMinutes: cleanType === 'series' ? 50 : 124,
      rating: 8.0,
      overview: overview?.trim() || 'Lagt til via Overseerr-søk og klar for forespørsel.',
      posterKey: cleanType === 'series' ? 'poster_arctic_signal' : 'poster_solaris_orbit',
      availability: 'unavailable',
      availableAt: null,
      addedBySource: 'overseerr',
      ...(cleanType === 'series'
        ? { seasons: [{ seasonNumber: 1, episodeCount: 8, availableEpisodes: 0, monitored: true }] }
        : {}),
    };
    db.media.unshift(newItem);
    appendLog(db, 'info', 'overseerr', `Added discoverable title "${newItem.title}" (${newItem.type}).`);
    saveStore(db);
    res.status(201).json(newItem);
  });

  app.post('/api/requests', async (req, res) => {
    const db = loadStore();
    const user = getSessionUser(req, db) || (!IS_PROD && !db.ownerPlexId ? db.users[0] : null);
    if (!user) {
      res.status(401).json({ error: 'Krever innlogging med Plex' });
      return;
    }

    const { mediaId, seasons, notes } = req.body as {
      mediaId?: string;
      seasons?: number[];
      notes?: string;
    };

    const media = db.media.find((m) => m.id === mediaId);
    if (!media) {
      res.status(404).json({ error: 'Medieelement ikke funnet' });
      return;
    }

    if (media.availability === 'available') {
      res.status(409).json({ error: 'Tittelen er allerede tilgjengelig i biblioteket' });
      return;
    }

    // Check Overseerr-based quota
    if (media.type === 'movie' && user.movieQuotaUsed >= user.movieQuotaLimit) {
      res.status(429).json({ error: 'Filmkvote oppbrukt for denne perioden' });
      return;
    }
    if (media.type === 'series' && user.tvQuotaUsed >= user.tvQuotaLimit) {
      res.status(429).json({ error: 'Seriekvote oppbrukt for denne perioden' });
      return;
    }

    // Check duplicate active request
    const duplicate = db.requests.find(
      (r) => r.mediaId === media.id && r.userId === user.id && r.status !== 'declined'
    );
    if (duplicate) {
      res.status(409).json({ error: 'Du har allerede en aktiv forespørsel for denne tittelen' });
      return;
    }

    const overseerrForward = await forwardRequestToOverseerr(db, media, seasons);
    const nowIso = new Date().toISOString();
    const requestRecord: MediaRequest = {
      id: `req-${Date.now()}`,
      overseerrRequestId: overseerrForward.externalId || Math.floor(500 + Math.random() * 499),
      mediaId: media.id,
      mediaTitle: media.title,
      mediaType: media.type,
      year: media.year,
      posterKey: media.posterKey,
      posterUrl: media.posterUrl,
      userId: user.id,
      username: user.username,
      status: 'pending',
      requestedSeasons: media.type === 'series' ? seasons || [1] : undefined,
      notes: notes?.trim(),
      createdAt: nowIso,
      updatedAt: nowIso,
      approvedAt: null,
      availableAt: null,
    };

    if (media.type === 'movie') {
      user.movieQuotaUsed += 1;
    } else {
      user.tvQuotaUsed += 1;
    }

    db.requests.unshift(requestRecord);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      type: 'request_submitted',
      mediaId: media.id,
      mediaTitle: media.title,
      mediaType: media.type,
      message: `Forespørsel for ${media.title} sendt til Overseerr (#${requestRecord.overseerrRequestId}).`,
      channels: ['in_app'],
      read: false,
      createdAt: nowIso,
    });
    appendLog(
      db,
      'info',
      'overseerr',
      `User ${user.username} requested "${media.title}" (#${requestRecord.overseerrRequestId}).`
    );
    saveStore(db);

    res.status(201).json({
      request: requestRecord,
      user,
      overseerrSynced: overseerrForward.synced,
    });
  });

  app.post('/api/notifications/read', (req, res) => {
    const db = loadStore();
    const user = getSessionUser(req, db);
    const { id } = req.body as { id?: string };
    for (const n of db.notifications) {
      if (!user || n.userId === user.id || user.role === 'admin') {
        if (!id || n.id === id) {
          n.read = true;
        }
      }
    }
    saveStore(db);
    res.json({ ok: true });
  });

  // --- Admin Endpoints ---
  function requireAdmin(req: Request, res: Response, db: StoredDatabase): UserAccount | null {
    const sessionUser = getSessionUser(req, db);
    const user =
      sessionUser ||
      (!IS_PROD && !db.ownerPlexId ? db.users.find((u) => u.role === 'admin') || null : null);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Kun administrator har tilgang' });
      return null;
    }
    return user;
  }

  app.patch('/api/admin/integrations', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;

    const body = req.body as {
      plex?: {
        enabled?: boolean;
        url?: string;
        apiKey?: string;
        serverName?: string;
        machineIdentifier?: string;
        clientId?: string;
      };
      overseerr?: { enabled?: boolean; url?: string; apiKey?: string; defaultMovieQuota?: number; defaultTvQuota?: number };
      sonarr?: { enabled?: boolean; url?: string; apiKey?: string; rootFolder?: string; qualityProfile?: string };
      radarr?: { enabled?: boolean; url?: string; apiKey?: string; rootFolder?: string; qualityProfile?: string };
      notifications?: {
        ntfyUrl?: string;
        ntfyTopic?: string;
        fcmEnabled?: boolean;
        fcmServerKey?: string;
        webhookSecret?: string;
        notifyOnApproved?: boolean;
        notifyOnAvailable?: boolean;
      };
    };

    for (const svc of ['plex', 'overseerr', 'sonarr', 'radarr'] as const) {
      const incoming = body[svc];
      if (!incoming) continue;
      const target = db.integrations[svc];
      if (typeof incoming.enabled === 'boolean') target.enabled = incoming.enabled;
      if (typeof incoming.url === 'string') target.url = incoming.url.trim();
      if (typeof incoming.apiKey === 'string' && incoming.apiKey.trim() !== '') {
        target.secretEncrypted = encryptSecret(incoming.apiKey.trim());
      }
      if (svc === 'plex') {
        const p = body.plex!;
        if (typeof p.serverName === 'string') {
          const cleanName = p.serverName.trim() || 'Plex';
          target.extra.serverName = cleanName;
          db.branding.serverName = cleanName;
          db.branding.updatedAt = new Date().toISOString();
        }
        if (typeof p.machineIdentifier === 'string') target.extra.machineIdentifier = p.machineIdentifier;
        if (typeof p.clientId === 'string' && p.clientId.trim() !== '') {
          target.extra.clientId = p.clientId.trim();
        }
      }
      if (svc === 'overseerr') {
        const o = body.overseerr!;
        if (typeof o.defaultMovieQuota === 'number') target.extra.defaultMovieQuota = o.defaultMovieQuota;
        if (typeof o.defaultTvQuota === 'number') target.extra.defaultTvQuota = o.defaultTvQuota;
      }
      if (svc === 'sonarr') {
        const s = body.sonarr!;
        if (typeof s.rootFolder === 'string') target.extra.rootFolder = s.rootFolder;
        if (typeof s.qualityProfile === 'string') target.extra.qualityProfile = s.qualityProfile;
      }
      if (svc === 'radarr') {
        const r = body.radarr!;
        if (typeof r.rootFolder === 'string') target.extra.rootFolder = r.rootFolder;
        if (typeof r.qualityProfile === 'string') target.extra.qualityProfile = r.qualityProfile;
      }
    }

    if (body.notifications) {
      const n = body.notifications;
      if (typeof n.ntfyUrl === 'string') db.integrations.notifications.ntfyUrl = n.ntfyUrl.trim();
      if (typeof n.ntfyTopic === 'string') db.integrations.notifications.ntfyTopic = n.ntfyTopic.trim();
      if (typeof n.fcmEnabled === 'boolean') db.integrations.notifications.fcmEnabled = n.fcmEnabled;
      if (typeof n.notifyOnApproved === 'boolean') db.integrations.notifications.notifyOnApproved = n.notifyOnApproved;
      if (typeof n.notifyOnAvailable === 'boolean') db.integrations.notifications.notifyOnAvailable = n.notifyOnAvailable;
      if (typeof n.fcmServerKey === 'string' && n.fcmServerKey.trim() !== '') {
        db.integrations.notifications.fcmServerKeyEncrypted = encryptSecret(n.fcmServerKey.trim());
      }
      if (typeof n.webhookSecret === 'string' && n.webhookSecret.trim() !== '') {
        db.integrations.notifications.webhookSecretEncrypted = encryptSecret(n.webhookSecret.trim());
      }
    }

    appendLog(db, 'info', 'system', 'Admin updated integration configuration and encrypted secrets.');
    saveStore(db);
    res.json(toPublicIntegrations(db));
  });

  app.post('/api/admin/plex/select-server', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;

    const { machineIdentifier, connectionUri } = req.body as {
      machineIdentifier?: string;
      connectionUri?: string;
    };
    const server = (db.discoveredPlexServers || []).find(
      (s) => s.machineIdentifier === machineIdentifier
    );
    if (!server) {
      res.status(404).json({ error: 'Fant ikke valgt Plex-server i oppdaget liste.' });
      return;
    }

    const fallbackConn =
      server.connections.find((c) => !c.relay && c.uri.startsWith('https://')) ||
      server.connections.find((c) => !c.relay) ||
      server.connections[0];
    const chosenUri = (connectionUri && connectionUri.trim()) || fallbackConn?.uri || db.integrations.plex.url;

    db.integrations.plex.enabled = true;
    db.integrations.plex.url = chosenUri;
    db.integrations.plex.extra.serverName = server.name;
    db.branding.serverName = server.name;
    db.branding.updatedAt = new Date().toISOString();
    db.integrations.plex.extra.machineIdentifier = server.machineIdentifier;
    if (server.accessTokenEncrypted) {
      db.integrations.plex.secretEncrypted = server.accessTokenEncrypted;
    }
    db.integrations.plex.lastStatus = 'untested';
    db.integrations.plex.lastMessage = `Valgt Plex-server: ${server.name}`;

    appendLog(db, 'info', 'plex', `Admin selected Plex server "${server.name}" (${chosenUri}).`);
    saveStore(db);
    res.json({
      integrations: toPublicIntegrations(db),
      discoveredPlexServers: toPublicDiscoveredServers(db),
    });
  });

  app.post('/api/admin/setup/reset', (req, res) => {
    const db = loadStore();
    if (db.ownerPlexId && !requireAdmin(req, res, db)) return;
    resetStoreToFreshSetup();
    res.clearCookie('medianexus_sid');
    res.json({ ok: true });
  });

  app.post('/api/admin/integrations/:service/test', async (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const service = req.params.service as 'plex' | 'overseerr' | 'sonarr' | 'radarr' | 'ntfy';

    if (service === 'ntfy') {
      const ok = await dispatchNtfyNotification(
        db,
        'MediaNexus Testvarsel',
        'Pushvarsling mellom Linux Docker-backend og Android/ntfy fungerer.',
        'default'
      );
      saveStore(db);
      res.json({ ok, message: ok ? 'Testvarsel sendt til ntfy' : 'Kunne ikke nå ntfy-server' });
      return;
    }

    if (!['plex', 'overseerr', 'sonarr', 'radarr'].includes(service)) {
      res.status(400).json({ error: 'Ugyldig tjeneste' });
      return;
    }

    const result = await testServiceConnection(service, db);
    const ep = db.integrations[service];
    ep.lastTestedAt = new Date().toISOString();
    ep.lastStatus = result.ok ? 'ok' : 'error';
    ep.lastMessage = result.message;
    appendLog(db, result.ok ? 'info' : 'warn', service, `Connection test: ${result.message}`);
    saveStore(db);
    res.json({ ...result, integrations: toPublicIntegrations(db) });
  });

  app.post('/api/admin/sync', async (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const summary = await runFullIntegrationSync(db);
    saveStore(db);
    res.json({
      ...summary,
      media: db.media,
      integrations: toPublicIntegrations(db),
      logs: db.logs.slice(0, 40),
    });
  });

  app.post('/api/admin/branding', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const incoming = req.body as Partial<BrandingConfig>;
    const cleanServerName =
      typeof incoming.serverName === 'string'
        ? incoming.serverName.trim() || 'Plex'
        : db.branding.serverName || String(db.integrations.plex.extra.serverName || 'Plex');
    db.integrations.plex.extra.serverName = cleanServerName;
    db.branding = {
      appName: incoming.appName?.trim() || db.branding.appName,
      serverName: cleanServerName,
      logoDataUrl: incoming.logoDataUrl !== undefined ? incoming.logoDataUrl : db.branding.logoDataUrl,
      palette: incoming.palette || db.branding.palette,
      updatedAt: new Date().toISOString(),
    };
    appendLog(
      db,
      'info',
      'system',
      `Branding updated (${db.branding.appName}, server "${cleanServerName}", primary ${db.branding.palette.primary}).`
    );
    saveStore(db);
    res.json(db.branding);
  });

  app.post('/api/admin/requests/:id/status', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const { status } = req.body as { status?: RequestStatus };
    const reqRecord = db.requests.find((r) => r.id === req.params.id);
    if (!reqRecord) {
      res.status(404).json({ error: 'Forespørsel ikke funnet' });
      return;
    }
    if (!status || !['pending', 'approved', 'downloading', 'available', 'declined'].includes(status)) {
      res.status(400).json({ error: 'Ugyldig status' });
      return;
    }

    const nowIso = new Date().toISOString();
    reqRecord.status = status;
    reqRecord.updatedAt = nowIso;
    const targetUser = db.users.find((u) => u.id === reqRecord.userId);

    if (status === 'approved') {
      reqRecord.approvedAt = nowIso;
      createNotificationForRequestEvent(db, reqRecord, targetUser, 'request_approved');
    } else if (status === 'available') {
      reqRecord.availableAt = nowIso;
      if (!reqRecord.approvedAt) reqRecord.approvedAt = nowIso;
      const mediaItem = db.media.find((m) => m.id === reqRecord.mediaId);
      if (mediaItem) {
        mediaItem.availability = 'available';
        mediaItem.availableAt = nowIso;
        if (mediaItem.seasons) {
          mediaItem.seasons = mediaItem.seasons.map((s) => ({
            ...s,
            availableEpisodes: s.episodeCount,
            monitored: true,
          }));
        }
      }
      createNotificationForRequestEvent(db, reqRecord, targetUser, 'media_available');
    }

    appendLog(db, 'info', 'overseerr', `Request #${reqRecord.overseerrRequestId} (${reqRecord.mediaTitle}) -> ${status}`);
    saveStore(db);
    res.json({
      request: reqRecord,
      media: db.media,
      notifications: db.notifications,
    });
  });

  app.patch('/api/admin/users/:id', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Bruker ikke funnet' });
      return;
    }
    const body = req.body as Partial<UserAccount>;
    if (body.role === 'admin' || body.role === 'user') target.role = body.role;
    if (typeof body.hasPlexServerAccess === 'boolean') target.hasPlexServerAccess = body.hasPlexServerAccess;
    if (typeof body.movieQuotaLimit === 'number') target.movieQuotaLimit = Math.max(0, body.movieQuotaLimit);
    if (typeof body.tvQuotaLimit === 'number') target.tvQuotaLimit = Math.max(0, body.tvQuotaLimit);
    saveStore(db);
    res.json(target);
  });

  // --- Webhook Receivers for Overseerr, Sonarr, Radarr, Plex ---
  app.post('/api/webhooks/:source', (req, res) => {
    const db = loadStore();
    const source = req.params.source as 'overseerr' | 'sonarr' | 'radarr' | 'plex';
    if (!['overseerr', 'sonarr', 'radarr', 'plex'].includes(source)) {
      res.status(400).json({ error: 'Ukjent webhook-kilde' });
      return;
    }

    const configuredSecret = decryptSecret(db.integrations.notifications.webhookSecretEncrypted);
    const providedSecret = req.header('x-webhook-secret') || String(req.query.secret || '');
    if (configuredSecret && !secretsMatch(providedSecret, configuredSecret)) {
      res.status(401).json({ error: 'Ugyldig webhook-hemmelighet' });
      return;
    }

    const payload = req.body as {
      notification_type?: string;
      eventType?: string;
      subject?: string;
      media?: { tmdbId?: number; title?: string; media_type?: string };
      movie?: { tmdbId?: number; title?: string };
      series?: { tvdbId?: number; title?: string };
    };

    const rawEvent = (payload.notification_type || payload.eventType || 'MEDIA_AVAILABLE').toUpperCase();
    const tmdbId = payload.media?.tmdbId || payload.movie?.tmdbId;
    const titleHint = payload.subject || payload.media?.title || payload.movie?.title || payload.series?.title || '';

    const matchedMedia = db.media.find(
      (m) => (tmdbId && m.tmdbId === Number(tmdbId)) || (titleHint && m.title.toLowerCase() === titleHint.toLowerCase())
    );

    const nowIso = new Date().toISOString();
    if (matchedMedia) {
      const matchedRequests = db.requests.filter((r) => r.mediaId === matchedMedia.id);
      if (rawEvent.includes('APPROVED')) {
        for (const r of matchedRequests) {
          r.status = 'approved';
          r.approvedAt = nowIso;
          r.updatedAt = nowIso;
          createNotificationForRequestEvent(
            db,
            r,
            db.users.find((u) => u.id === r.userId),
            'request_approved'
          );
        }
      } else if (rawEvent.includes('AVAILABLE') || rawEvent.includes('DOWNLOAD') || rawEvent.includes('IMPORT')) {
        matchedMedia.availability = 'available';
        matchedMedia.availableAt = nowIso;
        for (const r of matchedRequests) {
          r.status = 'available';
          r.availableAt = nowIso;
          r.updatedAt = nowIso;
          createNotificationForRequestEvent(
            db,
            r,
            db.users.find((u) => u.id === r.userId),
            'media_available'
          );
        }
      }
    }

    appendLog(db, 'info', source, `Processed ${source} webhook (${rawEvent}) for "${titleHint || tmdbId || 'library'}".`);
    saveStore(db);
    res.json({ received: true, source, event: rawEvent, matchedMediaId: matchedMedia?.id || null });
  });

  // --- Vite dev middleware or static production build ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediaNexus server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
