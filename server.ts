import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import type {
  ArrServiceKey,
  BrandingConfig,
  DiscoverResponse,
  EmailEvent,
  LanguageCode,
  MediaRequest,
  MediaType,
  RequestStatus,
  SeasonalTheme,
  ServiceKey,
  TitleDetails,
  UserAccount,
} from './src/types.ts';
import { LOGO_TOKEN, SAMPLE_MACRO_VALUES, renderTemplate } from './src/utils/emailTemplate.ts';
import {
  addMovie,
  addSeries,
  getArrOptions,
  getLibraryIndex,
  serviceFor,
  seriesSeasonsOnServer,
  type LibraryIndex,
} from './server/arr.ts';
import { decryptSecret, encryptSecret, generateToken, secretsMatch } from './server/crypto.ts';
import { applyEmailPatch, emailLogo, requestMacroValues, sendEmail, sendRequestEmail, toPublicEmail } from './server/email.ts';
import { canRequest, mergePermissions, mergeQuota, publicUser, quotaRemaining } from './server/quota.ts';
import { buildGuide } from './server/guide.ts';
import { buildUpcoming } from './server/upcoming.ts';
import { APP_INFO, frontendBuild } from './server/version.ts';
import { clearCache } from './server/http.ts';
import {
  createNotificationForRequestEvent,
  createPlexAuthPin,
  dispatchNtfyNotification,
  markRequestAvailable,
  pollPlexAuthPin,
  refreshRequestStatuses,
  requestMediaId,
  runFullIntegrationSync,
  testServiceConnection,
} from './server/integrations.ts';
import {
  ALL_PERMISSIONS,
  ARR_SERVICES,
  UNLIMITED_QUOTA,
  VALID_LANGS,
  appendLog,
  isEndpointReady,
  loadStore,
  resetStoreToFreshSetup,
  saveStore,
  toPublicDiscoveredServers,
  toPublicIntegrations,
  type StoredDatabase,
} from './server/store.ts';
import { discoverTitles, getDetails, isTmdbReady, searchTitles, seasonalThemeFor } from './server/tmdb.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const SERVICES: ServiceKey[] = ['plex', 'tmdb', ...ARR_SERVICES];
const THEMES: SeasonalTheme[] = ['christmas', 'easter', 'halloween', 'valentine', 'summer'];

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
  const sid = headerSid || cookies['plexguide_sid'];
  if (!sid) return null;
  const session = db.sessions[sid];
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) || null;
}

/** Logged-in user, or the demo admin in local development before anyone has claimed the instance. */
function getEffectiveUser(req: Request, db: StoredDatabase): UserAccount | null {
  const user = getSessionUser(req, db);
  if (user) return user;
  if (!IS_PROD && !db.ownerPlexId && req.header('x-logged-out') !== '1') {
    return db.users.find((u) => u.role === 'admin') || db.users[0] || null;
  }
  return null;
}

function setSessionCookie(res: Response, sid: string): void {
  res.cookie('plexguide_sid', sid, {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function langParam(req: Request, db: StoredDatabase): LanguageCode {
  const q = String(req.query.lang || '') as LanguageCode;
  return VALID_LANGS.includes(q) ? q : db.settings.defaultLanguage;
}

function capabilities(db: StoredDatabase) {
  return {
    tmdb: isTmdbReady(db),
    sonarr: isEndpointReady(db.integrations.sonarr),
    radarr: isEndpointReady(db.integrations.radarr),
    sonarr4k: isEndpointReady(db.integrations.sonarr4k),
    radarr4k: isEndpointReady(db.integrations.radarr4k),
  };
}

function onServer(index: LibraryIndex, type: MediaType, tmdbId: number, tvdbId?: number) {
  if (type === 'movie') {
    return { hd: index.movies.hd.has(tmdbId), '4k': index.movies['4k'].has(tmdbId) };
  }
  const has = (q: 'hd' | '4k') =>
    index.seriesTmdb[q].has(tmdbId) || (tvdbId !== undefined && index.seriesTvdb[q].has(tvdbId));
  return { hd: has('hd'), '4k': has('4k') };
}

function activeRequestFor(db: StoredDatabase, type: MediaType, tmdbId: number): MediaRequest | undefined {
  return db.requests.find(
    (r) => r.mediaType === type && r.tmdbId === tmdbId && r.status !== 'declined' && r.status !== 'failed'
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), ...APP_INFO });
  });

  app.get('/api/branding', (_req, res) => {
    const db = loadStore();
    res.json(db.branding);
  });

  /** The favicon uploaded in the admin panel, or 404 so the browser uses its default. */
  app.get('/favicon.ico', (_req, res) => {
    const match = /^data:(image\/[\w.+-]+);base64,(.*)$/s.exec(loadStore().branding.faviconDataUrl || '');
    if (!match) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', match[1]);
    res.setHeader('Cache-Control', 'no-cache');
    // An uploaded SVG must never run as a page on this site.
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(Buffer.from(match[2], 'base64'));
  });

  // API answers are always fresh; routes that may be cached (images) set their own header afterwards.
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/bootstrap', (req, res) => {
    const db = loadStore();
    const currentUser = req.query.auto === '0' ? getSessionUser(req, db) : getEffectiveUser(req, db);
    const isAdmin = currentUser?.role === 'admin';
    const userNotifications = currentUser
      ? db.notifications.filter((n) => n.userId === currentUser.id || isAdmin)
      : [];

    res.json({
      currentUser: currentUser ? publicUser(db, currentUser) : null,
      ownerClaimed: Boolean(db.ownerPlexId),
      discoveredPlexServers: isAdmin ? toPublicDiscoveredServers(db) : [],
      branding: db.branding,
      settings: db.settings,
      capabilities: capabilities(db),
      appInfo: { ...APP_INFO, frontendBuild: frontendBuild() },
      requests: isAdmin ? db.requests : currentUser ? db.requests.filter((r) => r.userId === currentUser.id) : [],
      notifications: userNotifications,
      users: isAdmin ? db.users.map((u) => publicUser(db, u)) : [],
      integrations: isAdmin ? toPublicIntegrations(db) : null,
      email: isAdmin ? toPublicEmail(db) : null,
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
          const preferred = db.discoveredPlexServers.find((s) => s.owned) || db.discoveredPlexServers[0];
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
        (u) =>
          u.plexId === result.user!.plexId || u.username.toLowerCase() === result.user!.username.toLowerCase()
      );
      if (!user) {
        const isAdminUser = isFirstOwnerClaim || isOwner || db.users.length === 0;
        user = {
          id: `usr-${Date.now()}`,
          plexId: result.user.plexId,
          username: result.user.username,
          email: result.user.email,
          avatarInitials: result.user.username.slice(0, 2).toUpperCase(),
          role: isAdminUser ? 'admin' : 'user',
          hasPlexServerAccess: true,
          language: null,
          // The owner may wish for anything; everyone else starts with the defaults from the admin panel.
          movieQuota: { ...(isAdminUser ? UNLIMITED_QUOTA : db.settings.defaultMovieQuota) },
          tvQuota: { ...(isAdminUser ? UNLIMITED_QUOTA : db.settings.defaultTvQuota) },
          permissions: { ...(isAdminUser ? ALL_PERMISSIONS : db.settings.defaultPermissions) },
          movieQuotaUsed: 0,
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
      res.json({ authenticated: true, sessionId: sid, user: publicUser(db, user), ownerClaimed: true });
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
    res.json({ sessionId: sid, user: publicUser(db, user) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const db = loadStore();
    const headerSid = req.header('x-session-id');
    const cookies = parseCookies(req.headers.cookie);
    const sid = headerSid || cookies['plexguide_sid'];
    if (sid && db.sessions[sid]) {
      delete db.sessions[sid];
      saveStore(db);
    }
    res.clearCookie('plexguide_sid');
    res.json({ ok: true });
  });

  /** A user's personal language; null = follow the system language. */
  app.patch('/api/user/language', (req, res) => {
    const db = loadStore();
    const user = getSessionUser(req, db);
    const { language } = req.body as { language?: LanguageCode | null };
    if (language !== null && (!language || !VALID_LANGS.includes(language))) {
      res.status(400).json({ error: 'Ugyldig språkkode' });
      return;
    }
    if (user) {
      user.language = language;
      saveStore(db);
    }
    res.json({ language });
  });

  // --- Guide (front page) ---
  app.get('/api/guide', async (req, res) => {
    const db = loadStore();
    if (!getEffectiveUser(req, db)) {
      res.status(401).json({ error: 'Krever innlogging med Plex' });
      return;
    }
    try {
      res.json(await buildGuide(db, langParam(req, db), !IS_PROD));
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Kunne ikke bygge guiden' });
    }
  });

  // --- Movies waiting for a digital release ("Filmer som kommer") ---
  app.get('/api/upcoming', async (req, res) => {
    const db = loadStore();
    if (!getEffectiveUser(req, db)) {
      res.status(401).json({ error: 'Krever innlogging med Plex' });
      return;
    }
    try {
      res.json(await buildUpcoming(db, langParam(req, db)));
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Kunne ikke hente filmer' });
    }
  });

  // --- Discover ("Legg til ønske") ---
  app.get('/api/discover', async (req, res) => {
    const db = loadStore();
    if (!getEffectiveUser(req, db)) {
      res.status(401).json({ error: 'Krever innlogging med Plex' });
      return;
    }
    const suggestedTheme = seasonalThemeFor(new Date());
    // No theme unless the user picks one; 'auto' (the season's theme) is still accepted.
    const rawTheme = String(req.query.theme ?? 'general');
    const theme: SeasonalTheme | null =
      rawTheme === 'auto' ? suggestedTheme : THEMES.includes(rawTheme as SeasonalTheme) ? (rawTheme as SeasonalTheme) : null;
    const type: MediaType | 'all' = req.query.type === 'series' ? 'series' : req.query.type === 'movie' ? 'movie' : 'all';
    const page = Math.max(1, Math.min(500, Number(req.query.page) || 1));
    const query = String(req.query.q || '').trim();
    // Only titles originally in Norwegian, Swedish or Danish.
    const nordic = req.query.nordic === '1';

    if (!isTmdbReady(db)) {
      const empty: DiscoverResponse = { items: [], page: 1, totalPages: 0, theme, suggestedTheme, configured: false };
      res.json(empty);
      return;
    }

    try {
      const lang = langParam(req, db);
      const [result, index] = await Promise.all([
        query ? searchTitles(db, query, page, lang, nordic) : discoverTitles(db, { type, theme, page, lang, nordic }),
        getLibraryIndex(db),
      ]);
      // Hide everything that is already on the server (in Sonarr/Radarr, regular or 4K).
      const items = result.items
        .filter((item) => type === 'all' || item.type === type)
        .filter((item) => {
          const has = onServer(index, item.type, item.tmdbId);
          return !has.hd && !has['4k'];
        })
        .map((item) => ({ ...item, requested: Boolean(activeRequestFor(db, item.type, item.tmdbId)) }));
      const response: DiscoverResponse = {
        items,
        page: result.page,
        totalPages: result.totalPages,
        theme: query ? null : theme,
        suggestedTheme,
        configured: true,
      };
      res.json(response);
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Kunne ikke hente titler fra TMDB' });
    }
  });

  app.get('/api/titles/:type/:tmdbId', async (req, res) => {
    const db = loadStore();
    const user = getEffectiveUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'Krever innlogging med Plex' });
      return;
    }
    const type: MediaType = req.params.type === 'series' ? 'series' : 'movie';
    const tmdbId = Number(req.params.tmdbId);
    if (!Number.isFinite(tmdbId) || !isTmdbReady(db)) {
      res.status(404).json({ error: 'Fant ikke tittelen' });
      return;
    }
    try {
      const [details, index] = await Promise.all([getDetails(db, type, tmdbId, langParam(req, db)), getLibraryIndex(db)]);
      const { numberOfSeasons: _n, ...rest } = details;
      const existing = activeRequestFor(db, type, tmdbId);
      const body: TitleDetails = {
        ...rest,
        onServer: onServer(index, type, tmdbId, details.tvdbId),
        existingRequest: existing && (user.role === 'admin' || existing.userId === user.id) ? existing : existing ? { ...existing, username: '' } : undefined,
      };
      if (type === 'series') {
        body.serverSeasons = await seriesSeasonsOnServer(db, details.tvdbId);
        const active = db.requests.filter(
          (r) => r.mediaType === 'series' && r.tmdbId === tmdbId && r.status !== 'declined' && r.status !== 'failed'
        );
        body.requestedSeasons = {
          hd: [...new Set(active.filter((r) => !r.is4k).flatMap((r) => r.requestedSeasons || []))],
          '4k': [...new Set(active.filter((r) => r.is4k).flatMap((r) => r.requestedSeasons || []))],
        };
      }
      res.json(body);
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Kunne ikke hente detaljer' });
    }
  });

  // --- Requests ---
  app.post('/api/requests', async (req, res) => {
    const db = loadStore();
    const user = getEffectiveUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'Krever innlogging med Plex' });
      return;
    }
    const { tmdbId, type, seasons, is4k } = req.body as {
      tmdbId?: number;
      type?: MediaType;
      seasons?: number[];
      is4k?: boolean;
    };
    const mediaType: MediaType = type === 'series' ? 'series' : 'movie';
    const wants4k = Boolean(is4k);
    if (!tmdbId || !Number.isFinite(Number(tmdbId))) {
      res.status(400).json({ error: 'Mangler TMDB-id' });
      return;
    }
    if (!isTmdbReady(db)) {
      res.status(503).json({ error: 'TMDB er ikke satt opp i Adminpanelet' });
      return;
    }
    const target = serviceFor(mediaType === 'movie' ? 'radarr' : 'sonarr', wants4k);
    if (!isEndpointReady(db.integrations[target])) {
      res.status(400).json({
        error: wants4k ? 'Ingen 4K-server er satt opp for denne typen' : 'Ingen server er satt opp for denne typen',
      });
      return;
    }

    if (!canRequest(user, mediaType, wants4k)) {
      const what = `${mediaType === 'movie' ? 'filmer' : 'serier'}${wants4k ? ' i 4K' : ''}`;
      res.status(403).json({ error: `Du har ikke tilgang til å ønske ${what}` });
      return;
    }
    if (quotaRemaining(db, user, mediaType) <= 0) {
      res.status(429).json({
        error: `${mediaType === 'movie' ? 'Filmkvoten' : 'Seriekvoten'} er brukt opp for denne perioden`,
      });
      return;
    }
    const activeSameTitle = db.requests.filter(
      (r) =>
        r.mediaType === mediaType &&
        r.tmdbId === Number(tmdbId) &&
        r.is4k === wants4k &&
        r.status !== 'declined' &&
        r.status !== 'failed'
    );
    // Movies: one active wish. Series: a new wish is fine as long as it asks for other seasons.
    const requestedNow = (seasons || []).filter((n) => Number.isInteger(n) && n > 0);
    const duplicate = activeSameTitle.find(
      (r) =>
        mediaType === 'movie' ||
        !requestedNow.length ||
        !r.requestedSeasons?.length ||
        requestedNow.some((n) => r.requestedSeasons!.includes(n))
    );
    if (duplicate) {
      res.status(409).json({
        error:
          mediaType === 'series'
            ? 'Det finnes allerede et ønske for en eller flere av disse sesongene'
            : 'Det finnes allerede et ønske for denne tittelen',
      });
      return;
    }

    let details;
    try {
      details = await getDetails(db, mediaType, Number(tmdbId), db.settings.defaultLanguage);
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Kunne ikke hente tittel fra TMDB' });
      return;
    }
    if (mediaType === 'series' && !details.tvdbId) {
      res.status(422).json({ error: 'Serien mangler TVDB-id i TMDB og kan ikke legges til i Sonarr' });
      return;
    }
    const index = await getLibraryIndex(db);
    if (onServer(index, mediaType, details.tmdbId, details.tvdbId)[wants4k ? '4k' : 'hd'] && mediaType === 'movie') {
      res.status(409).json({ error: 'Tittelen finnes allerede på serveren' });
      return;
    }

    const nowIso = new Date().toISOString();
    let validSeasons = requestedNow;
    if (mediaType === 'series') {
      // Leave out seasons that are already on the chosen server.
      const onServerSeasons = (await seriesSeasonsOnServer(db, details.tvdbId))[wants4k ? '4k' : 'hd'];
      const wanted = validSeasons.length ? validSeasons : (details.seasons || []).map((s) => s.seasonNumber);
      validSeasons = wanted.filter((n) => !onServerSeasons.includes(n));
      if (!validSeasons.length) {
        res.status(409).json({ error: 'De valgte sesongene finnes allerede på serveren' });
        return;
      }
    }
    const record: MediaRequest = {
      id: `req-${Date.now()}`,
      tmdbId: details.tmdbId,
      tvdbId: details.tvdbId,
      mediaType,
      mediaTitle: details.title,
      year: details.year || new Date().getFullYear(),
      posterUrl: details.posterUrl,
      userId: user.id,
      username: user.username,
      status: 'pending',
      is4k: wants4k,
      requestedSeasons: mediaType === 'series' ? validSeasons : undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
      approvedAt: null,
      availableAt: null,
    };

    db.requests.unshift(record);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      type: 'request_submitted',
      mediaId: requestMediaId(record),
      mediaTitle: record.mediaTitle,
      mediaType,
      message: `Ønsket om ${record.mediaTitle}${wants4k ? ' (4K)' : ''} er sendt og venter på godkjenning.`,
      channels: ['in_app'],
      read: false,
      createdAt: nowIso,
    });
    appendLog(db, 'info', 'system', `${user.username} ønsket "${record.mediaTitle}"${wants4k ? ' (4K)' : ''}.`);
    saveStore(db);
    void sendRequestEmail(db, 'request_created', record);
    res.status(201).json({ request: record, user: publicUser(db, user) });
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
    const user = getEffectiveUser(req, db);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Kun administrator har tilgang' });
      return null;
    }
    return user;
  }

  app.patch('/api/admin/integrations', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;

    type ServicePatch = {
      enabled?: boolean;
      url?: string;
      apiKey?: string;
      serverName?: string;
      machineIdentifier?: string;
      clientId?: string;
      qualityProfileId?: number | null;
      rootFolder?: string;
    };
    const body = req.body as Partial<Record<ServiceKey, ServicePatch>> & {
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

    for (const svc of SERVICES) {
      const incoming = body[svc];
      if (!incoming) continue;
      const target = db.integrations[svc];
      if (typeof incoming.enabled === 'boolean') target.enabled = incoming.enabled;
      if (typeof incoming.url === 'string') target.url = incoming.url.trim();
      if (typeof incoming.apiKey === 'string' && incoming.apiKey.trim() !== '') {
        target.secretEncrypted = encryptSecret(incoming.apiKey.trim());
      }
      if (svc === 'plex') {
        if (typeof incoming.serverName === 'string') {
          const cleanName = incoming.serverName.trim() || 'Plex';
          target.extra.serverName = cleanName;
          db.branding.serverName = cleanName;
          db.branding.updatedAt = new Date().toISOString();
        }
        if (typeof incoming.machineIdentifier === 'string') target.extra.machineIdentifier = incoming.machineIdentifier;
        if (typeof incoming.clientId === 'string' && incoming.clientId.trim() !== '') {
          target.extra.clientId = incoming.clientId.trim();
        }
      }
      if ((ARR_SERVICES as string[]).includes(svc)) {
        if (incoming.qualityProfileId === null) delete target.extra.qualityProfileId;
        else if (typeof incoming.qualityProfileId === 'number') target.extra.qualityProfileId = incoming.qualityProfileId;
        if (typeof incoming.rootFolder === 'string') target.extra.rootFolder = incoming.rootFolder.trim();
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

    clearCache();
    appendLog(db, 'info', 'system', 'Admin updated integration configuration and encrypted secrets.');
    saveStore(db);
    res.json(toPublicIntegrations(db));
  });

  app.patch('/api/admin/settings', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const body = req.body as Partial<typeof db.settings>;
    if (body.defaultLanguage !== undefined) {
      if (!VALID_LANGS.includes(body.defaultLanguage)) {
        res.status(400).json({ error: 'Ugyldig språk' });
        return;
      }
      db.settings.defaultLanguage = body.defaultLanguage;
    }
    if (body.guideDaysAhead !== undefined) {
      const days = Math.round(Number(body.guideDaysAhead));
      if (!Number.isFinite(days) || days < 1 || days > 90) {
        res.status(400).json({ error: 'Antall dager må være mellom 1 og 90' });
        return;
      }
      db.settings.guideDaysAhead = days;
    }
    if (body.timeFormat === '24h' || body.timeFormat === '12h') db.settings.timeFormat = body.timeFormat;
    if (body.defaultMovieQuota) db.settings.defaultMovieQuota = mergeQuota(db.settings.defaultMovieQuota, body.defaultMovieQuota);
    if (body.defaultTvQuota) db.settings.defaultTvQuota = mergeQuota(db.settings.defaultTvQuota, body.defaultTvQuota);
    if (body.defaultPermissions) {
      db.settings.defaultPermissions = mergePermissions(db.settings.defaultPermissions, body.defaultPermissions);
    }
    appendLog(db, 'info', 'system', `Systeminnstillinger oppdatert (språk ${db.settings.defaultLanguage}, guide ${db.settings.guideDaysAhead} dager).`);
    saveStore(db);
    res.json(db.settings);
  });

  /**
   * A copy of the store where one service uses the URL/API key typed in the admin form,
   * so connections can be tested before anything is saved. `unsaved` is true when the
   * values differ from what is stored.
   */
  function withFormValues(db: StoredDatabase, service: ServiceKey, body: unknown): { db: StoredDatabase; unsaved: boolean } {
    const { url, apiKey } = (body || {}) as { url?: string; apiKey?: string };
    const stored = db.integrations[service];
    const newUrl = typeof url === 'string' ? url.trim() : stored.url;
    const newKey = typeof apiKey === 'string' && apiKey.trim() !== '' ? apiKey.trim() : null;
    const unsaved = newUrl !== stored.url || (newKey !== null && newKey !== decryptSecret(stored.secretEncrypted));
    if (!unsaved) return { db, unsaved: false };
    const endpoint = {
      ...stored,
      extra: { ...stored.extra },
      url: newUrl,
      secretEncrypted: newKey !== null ? encryptSecret(newKey) : stored.secretEncrypted,
    };
    return { db: { ...db, integrations: { ...db.integrations, [service]: endpoint } }, unsaved: true };
  }

  app.post('/api/admin/arr/:service/options', async (req, res) => {
    const stored = loadStore();
    if (!requireAdmin(req, res, stored)) return;
    const service = req.params.service as ArrServiceKey;
    if (!ARR_SERVICES.includes(service)) {
      res.status(400).json({ error: 'Ugyldig tjeneste' });
      return;
    }
    const { db } = withFormValues(stored, service, req.body);
    if (!db.integrations[service].url || !decryptSecret(db.integrations[service].secretEncrypted)) {
      res.status(400).json({ error: 'Fyll inn URL og API-nøkkel først' });
      return;
    }
    try {
      res.json(await getArrOptions(db, service));
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Kunne ikke hente profiler' });
    }
  });

  app.post('/api/admin/plex/select-server', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;

    const { machineIdentifier, connectionUri } = req.body as {
      machineIdentifier?: string;
      connectionUri?: string;
    };
    const server = (db.discoveredPlexServers || []).find((s) => s.machineIdentifier === machineIdentifier);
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
    clearCache();
    res.clearCookie('plexguide_sid');
    res.json({ ok: true });
  });

  app.post('/api/admin/integrations/:service/test', async (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const service = req.params.service as ServiceKey | 'ntfy';

    if (service === 'ntfy') {
      const ok = await dispatchNtfyNotification(
        db,
        'PlexGuide Testvarsel',
        'Pushvarsling mellom Linux Docker-backend og Android/ntfy fungerer.',
        'default'
      );
      saveStore(db);
      res.json({ ok, message: ok ? 'Testvarsel sendt til ntfy' : 'Kunne ikke nå ntfy-server' });
      return;
    }

    if (!SERVICES.includes(service)) {
      res.status(400).json({ error: 'Ugyldig tjeneste' });
      return;
    }

    // Test what is typed in the form; only record the result when it matches the saved settings.
    const { db: testDb, unsaved } = withFormValues(db, service, req.body);
    const result = await testServiceConnection(service, testDb);
    const logSource = service === 'plex' || service === 'tmdb' ? service : service.startsWith('sonarr') ? 'sonarr' : 'radarr';
    appendLog(db, result.ok ? 'info' : 'warn', logSource, `Tilkoblingstest ${service}${unsaved ? ' (ikke lagret)' : ''}: ${result.message}`);
    if (!unsaved) {
      const ep = db.integrations[service];
      ep.lastTestedAt = new Date().toISOString();
      ep.lastStatus = result.ok ? 'ok' : 'error';
      ep.lastMessage = result.message;
    }
    saveStore(db);
    res.json({ ...result, unsaved, integrations: toPublicIntegrations(db) });
  });

  app.post('/api/admin/sync', async (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const summary = await runFullIntegrationSync(db);
    saveStore(db);
    res.json({
      ...summary,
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

    // Images: undefined = keep, null = remove, otherwise a data URL of an allowed image type.
    const image = (
      value: string | null | undefined,
      current: string | null | undefined,
      allowed: RegExp,
      label: string
    ): string | null => {
      if (value === undefined) return current ?? null;
      if (value === null || value === '') return null;
      if (typeof value !== 'string' || !allowed.test(value)) {
        throw new Error(`${label} må være en bildefil av riktig type`);
      }
      return value;
    };
    let logoDataUrl: string | null;
    let faviconDataUrl: string | null;
    let emailLogoDataUrl: string | null;
    try {
      logoDataUrl = image(incoming.logoDataUrl, db.branding.logoDataUrl, /^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,/, 'Logoen');
      faviconDataUrl = image(
        incoming.faviconDataUrl,
        db.branding.faviconDataUrl,
        /^data:image\/(x-icon|vnd\.microsoft\.icon|png|svg\+xml);base64,/,
        'Favicon'
      );
      // E-mail clients do not show SVG, so the e-mail logo must be a bitmap.
      emailLogoDataUrl = image(
        incoming.emailLogoDataUrl,
        db.branding.emailLogoDataUrl,
        /^data:image\/(png|jpe?g|gif);base64,/,
        'E-postlogoen'
      );
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Ugyldig bilde' });
      return;
    }

    db.integrations.plex.extra.serverName = cleanServerName;
    db.branding = {
      appName: incoming.appName?.trim() || db.branding.appName,
      serverName: cleanServerName,
      logoDataUrl,
      faviconDataUrl,
      emailLogoDataUrl,
      watermark: incoming.watermark
        ? {
            enabled: Boolean(incoming.watermark.enabled),
            opacity: Math.min(30, Math.max(1, Math.round(Number(incoming.watermark.opacity) || 6))),
          }
        : db.branding.watermark,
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

  app.post('/api/admin/requests/:id/status', async (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    const { status, rootFolder, qualityProfileId, tags } = req.body as {
      status?: RequestStatus;
      rootFolder?: string;
      qualityProfileId?: number;
      tags?: unknown;
    };
    // Folder, quality and tags picked in the approve dialog (otherwise the admin panel defaults are used).
    const choice = {
      rootFolder: typeof rootFolder === 'string' && rootFolder.trim() ? rootFolder.trim() : undefined,
      qualityProfileId: Number(qualityProfileId) || undefined,
      tags: Array.isArray(tags) ? tags.map(Number).filter((n) => Number.isInteger(n) && n > 0) : undefined,
    };
    const reqRecord = db.requests.find((r) => r.id === req.params.id);
    if (!reqRecord) {
      res.status(404).json({ error: 'Ønsket ble ikke funnet' });
      return;
    }
    if (!status || !['approved', 'available', 'declined'].includes(status)) {
      res.status(400).json({ error: 'Ugyldig status' });
      return;
    }

    const nowIso = new Date().toISOString();
    const targetUser = db.users.find((u) => u.id === reqRecord.userId);
    const service = serviceFor(reqRecord.mediaType === 'movie' ? 'radarr' : 'sonarr', reqRecord.is4k);

    if (status === 'approved') {
      if (!isEndpointReady(db.integrations[service])) {
        res.status(400).json({ error: `${service} er ikke satt opp` });
        return;
      }
      try {
        reqRecord.arrId =
          reqRecord.mediaType === 'movie'
            ? await addMovie(db, service, reqRecord.tmdbId, choice)
            : await addSeries(db, service, reqRecord.tvdbId!, reqRecord.requestedSeasons || [], choice);
        reqRecord.status = 'approved';
        reqRecord.approvedAt = nowIso;
        reqRecord.statusMessage = undefined;
        createNotificationForRequestEvent(db, reqRecord, targetUser, 'request_approved');
        void sendRequestEmail(db, 'request_approved', reqRecord);
        appendLog(db, 'info', reqRecord.mediaType === 'movie' ? 'radarr' : 'sonarr', `"${reqRecord.mediaTitle}" lagt til i ${service} og søk startet.`);
        clearCache('arr:');
        clearCache('guide:');
        clearCache('upcoming:');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'ukjent feil';
        reqRecord.status = 'failed';
        reqRecord.statusMessage = message;
        reqRecord.updatedAt = nowIso;
        appendLog(db, 'error', reqRecord.mediaType === 'movie' ? 'radarr' : 'sonarr', `Kunne ikke legge til "${reqRecord.mediaTitle}" i ${service}: ${message}`);
        saveStore(db);
        res.status(502).json({ error: `Kunne ikke legge til i ${service}: ${message}`, request: reqRecord });
        return;
      }
    } else if (status === 'available') {
      markRequestAvailable(db, reqRecord);
    } else if (status === 'declined') {
      // Declined wishes no longer count towards the quota (usage is computed from the wishes).
      reqRecord.status = 'declined';
      reqRecord.updatedAt = nowIso;
      void sendRequestEmail(db, 'request_declined', reqRecord);
    }
    reqRecord.updatedAt = nowIso;
    saveStore(db);
    res.json({ request: reqRecord, notifications: db.notifications });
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
    if (body.movieQuota) target.movieQuota = mergeQuota(target.movieQuota, body.movieQuota);
    if (body.tvQuota) target.tvQuota = mergeQuota(target.tvQuota, body.tvQuota);
    if (body.permissions) target.permissions = mergePermissions(target.permissions, body.permissions);
    saveStore(db);
    res.json(publicUser(db, target));
  });

  // --- E-mail settings ---
  app.patch('/api/admin/email', (req, res) => {
    const db = loadStore();
    if (!requireAdmin(req, res, db)) return;
    db.email = applyEmailPatch(db.email, req.body);
    appendLog(db, 'info', 'email', `E-postinnstillinger lagret (${db.email.enabled ? 'på' : 'av'}, ${db.email.provider}).`);
    saveStore(db);
    res.json(toPublicEmail(db));
  });

  /**
   * Sends a test e-mail with the settings typed in the form (not saved). With `event`, the template
   * for that event is rendered with example values (or a real wish when `requestId` is given).
   */
  app.post('/api/admin/email/test', async (req, res) => {
    const db = loadStore();
    const admin = requireAdmin(req, res, db);
    if (!admin) return;
    const { settings, to, event, requestId } = req.body as {
      settings?: unknown;
      to?: string;
      event?: EmailEvent;
      requestId?: string;
    };
    const effective = applyEmailPatch(db.email, settings);
    const recipient = (to || admin.email || '').trim();
    if (!recipient.includes('@')) {
      res.status(400).json({ ok: false, message: 'Skriv inn en gyldig mottakeradresse' });
      return;
    }
    try {
      const logo = emailLogo(db);
      let subject = `Testepost fra ${db.branding.appName}`;
      let text = `${logo ? `${LOGO_TOKEN}\n` : ''}Dette er en test av e-postinnstillingene i ${db.branding.appName}.\n\nFungerer dette, er alt klart.`;
      if (event && effective.templates[event]) {
        const sample = db.requests.find((r) => r.id === requestId);
        const values = sample
          ? await requestMacroValues(db, sample)
          : {
              ...SAMPLE_MACRO_VALUES,
              logo: logo ? LOGO_TOKEN : '',
              servernavn: db.branding.serverName || 'Plex',
              appnavn: db.branding.appName,
              lenke: effective.publicUrl || SAMPLE_MACRO_VALUES.lenke,
            };
        subject = `[Test] ${renderTemplate(effective.templates[event].subject, values).replace(/\s+/g, ' ')}`;
        text = renderTemplate(effective.templates[event].body, values);
      }
      await sendEmail(effective, [recipient], subject, text, emailLogo(db));
      appendLog(db, 'info', 'email', `Testepost sendt til ${recipient}.`);
      saveStore(db);
      // The test uses the form values; real notifications only use what is saved.
      const warning = db.email.enabled
        ? ''
        : ' Merk: varsler om ønsker sendes ikke før «Send e-post» er huket av og innstillingene er lagret.';
      res.json({ ok: true, message: `Testepost sendt til ${recipient}.${warning}`, warning: Boolean(warning) });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ukjent feil';
      appendLog(db, 'warn', 'email', `Testepost feilet: ${message}`);
      saveStore(db);
      res.json({ ok: false, message });
    }
  });

  // --- Webhook receivers (Sonarr, Radarr, Plex) ---
  app.post('/api/webhooks/:source', (req, res) => {
    const db = loadStore();
    const source = req.params.source as 'sonarr' | 'radarr' | 'plex';
    if (!['sonarr', 'radarr', 'plex'].includes(source)) {
      res.status(400).json({ error: 'Ukjent webhook-kilde' });
      return;
    }

    const configuredSecret = decryptSecret(db.integrations.notifications.webhookSecretEncrypted);
    const providedSecret = req.header('x-webhook-secret') || String(req.query.secret || '');
    if (configuredSecret && !secretsMatch(providedSecret, configuredSecret)) {
      res.status(401).json({ error: 'Ugyldig webhook-hemmelighet' });
      return;
    }

    const payload = (req.body || {}) as {
      eventType?: string;
      movie?: { tmdbId?: number; title?: string };
      series?: { tvdbId?: number; tmdbId?: number; title?: string };
    };
    const event = String(payload.eventType || 'unknown');

    // New downloads change what the guide and "already on server" checks should show.
    clearCache('arr:');
    clearCache('guide:');
    clearCache('upcoming:');

    const matches = db.requests.filter((r) => {
      if (r.status === 'declined' || r.status === 'available') return false;
      if (source === 'radarr') return r.mediaType === 'movie' && payload.movie?.tmdbId === r.tmdbId;
      if (source === 'sonarr') {
        return (
          r.mediaType === 'series' &&
          ((payload.series?.tvdbId && payload.series.tvdbId === r.tvdbId) ||
            (payload.series?.tmdbId && payload.series.tmdbId === r.tmdbId))
        );
      }
      return false;
    });

    const nowIso = new Date().toISOString();
    for (const r of matches) {
      if (event === 'Grab' && r.status === 'approved') {
        r.status = 'downloading';
        r.updatedAt = nowIso;
      } else if (event === 'Download' && r.mediaType === 'movie') {
        markRequestAvailable(db, r);
      }
    }
    const title = payload.movie?.title || payload.series?.title || '';
    appendLog(db, 'info', source === 'plex' ? 'plex' : source, `Webhook ${source} (${event})${title ? ` for "${title}"` : ''}.`);
    saveStore(db);

    // Series are complete only when all requested seasons are in, so check Sonarr after imports.
    if (source === 'sonarr' && event === 'Download' && matches.length) {
      void refreshRequestStatuses(db).then((n) => n && saveStore(db));
    }
    res.json({ received: true, source, event, matchedRequests: matches.map((r) => r.id) });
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
      // Built files in /assets have a content hash in their name and never change, so they can be cached
      // for good. index.html points at the current ones and must never be cached, or a browser or proxy
      // keeps showing the old app after an update.
      app.use(
        express.static(distDir, {
          index: false,
          setHeaders: (res, filePath) => {
            if (filePath.includes(`${path.sep}assets${path.sep}`)) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            }
          },
        })
      );
      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-store, must-revalidate');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // Keep request statuses in step with Sonarr/Radarr even without webhooks.
  setInterval(() => {
    const db = loadStore();
    void refreshRequestStatuses(db)
      .then((n) => n && saveStore(db))
      .catch(() => undefined);
  }, 10 * 60 * 1000).unref();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlexGuide ${APP_INFO.version}${APP_INFO.commit ? ` (${APP_INFO.commit})` : ''} listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
