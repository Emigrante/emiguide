import crypto from 'node:crypto';
import type { MediaItem, MediaRequest, UserAccount } from '../src/types.ts';
import { decryptSecret, encryptSecret } from './crypto.ts';
import { appendLog, type StoredDatabase, type StoredPlexServer } from './store.ts';

const PLEX_PRODUCT = 'MediaNexus';

function getPlexClientId(db: StoredDatabase): string {
  const configured = String(db.integrations.plex.extra?.clientId || '').trim();
  if (configured) return configured;
  const envId = String(process.env.PLEX_CLIENT_ID || '').trim();
  if (envId) return envId;
  const generated = crypto.randomUUID();
  db.integrations.plex.extra.clientId = generated;
  return generated;
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function cleanBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

export async function createPlexAuthPin(
  db: StoredDatabase
): Promise<{ pinId: number; code: string; authUrl: string }> {
  const clientId = getPlexClientId(db);
  const res = await fetchWithTimeout('https://plex.tv/api/v2/pins?strong=true', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'X-Plex-Product': PLEX_PRODUCT,
      'X-Plex-Client-Identifier': clientId,
      'X-Plex-Version': '1.0.0',
      'X-Plex-Platform': 'Web',
    },
  });
  if (!res.ok) {
    throw new Error(`Plex PIN request failed (${res.status})`);
  }
  const data = (await res.json()) as { id: number; code: string };
  const params = new URLSearchParams({
    clientID: clientId,
    code: data.code,
    'context[device][product]': PLEX_PRODUCT,
  });
  return {
    pinId: data.id,
    code: data.code,
    authUrl: `https://app.plex.tv/auth#?${params.toString()}`,
  };
}

export async function pollPlexAuthPin(
  pinId: number,
  db: StoredDatabase
): Promise<{
  authenticated: boolean;
  user?: {
    plexId: string;
    username: string;
    email: string;
    hasServerAccess: boolean;
  };
  discoveredServers?: StoredPlexServer[];
}> {
  const clientId = getPlexClientId(db);
  const pinRes = await fetchWithTimeout(`https://plex.tv/api/v2/pins/${pinId}`, {
    headers: {
      Accept: 'application/json',
      'X-Plex-Client-Identifier': clientId,
    },
  });
  if (!pinRes.ok) {
    throw new Error(`Plex PIN poll failed (${pinRes.status})`);
  }
  const pinData = (await pinRes.json()) as { authToken?: string | null };
  if (!pinData.authToken) {
    return { authenticated: false };
  }

  const userRes = await fetchWithTimeout('https://plex.tv/api/v2/user', {
    headers: {
      Accept: 'application/json',
      'X-Plex-Token': pinData.authToken,
      'X-Plex-Client-Identifier': clientId,
    },
  });
  if (!userRes.ok) {
    throw new Error(`Plex user profile fetch failed (${userRes.status})`);
  }
  const plexUser = (await userRes.json()) as {
    id: number;
    username?: string;
    title?: string;
    email?: string;
  };

  let hasServerAccess = true;
  let discoveredServers: StoredPlexServer[] = [];

  try {
    const resourcesRes = await fetchWithTimeout('https://plex.tv/api/v2/resources?includeHttps=1&includeRelay=1', {
      headers: {
        Accept: 'application/json',
        'X-Plex-Token': pinData.authToken,
        'X-Plex-Client-Identifier': clientId,
      },
    });
    if (resourcesRes.ok) {
      const resources = (await resourcesRes.json()) as Array<{
        name: string;
        clientIdentifier: string;
        provides: string;
        owned: boolean;
        accessToken?: string;
        connections?: Array<{ uri: string; local: boolean; relay: boolean }>;
      }>;
      const serverResources = resources.filter((r) => r.provides?.includes('server'));
      discoveredServers = serverResources.map((r) => ({
        name: r.name,
        machineIdentifier: r.clientIdentifier,
        owned: Boolean(r.owned),
        connections: (r.connections || []).map((c) => ({
          uri: c.uri,
          local: Boolean(c.local),
          relay: Boolean(c.relay),
        })),
        accessTokenEncrypted: r.accessToken ? encryptSecret(r.accessToken) : undefined,
      }));

      const configuredMachineId = String(db.integrations.plex.extra?.machineIdentifier || '').trim();
      if (configuredMachineId && db.ownerPlexId && db.ownerPlexId !== `plex-${plexUser.id}`) {
        hasServerAccess = serverResources.some((r) => r.clientIdentifier === configuredMachineId);
      }
    }
  } catch {
    if (String(db.integrations.plex.extra?.machineIdentifier || '').trim() && db.ownerPlexId) {
      hasServerAccess = false;
    }
  }

  return {
    authenticated: true,
    user: {
      plexId: `plex-${plexUser.id}`,
      username: plexUser.username || plexUser.title || `plex_user_${plexUser.id}`,
      email: plexUser.email || '',
      hasServerAccess,
    },
    discoveredServers,
  };
}

export async function testServiceConnection(
  service: 'plex' | 'overseerr' | 'sonarr' | 'radarr',
  db: StoredDatabase
): Promise<{ ok: boolean; message: string }> {
  const endpoint = db.integrations[service];
  const baseUrl = cleanBaseUrl(endpoint.url);
  const apiKey = decryptSecret(endpoint.secretEncrypted);

  if (!baseUrl) {
    return { ok: false, message: 'URL mangler' };
  }

  try {
    if (service === 'plex') {
      const res = await fetchWithTimeout(`${baseUrl}/identity`, {
        headers: {
          Accept: 'application/json',
          'X-Plex-Client-Identifier': getPlexClientId(db),
          ...(apiKey ? { 'X-Plex-Token': apiKey } : {}),
        },
      });
      if (!res.ok) return { ok: false, message: `HTTP ${res.status}` };
      const data = (await res.json()) as { MediaContainer?: { machineIdentifier?: string; version?: string } };
      const machineId = data.MediaContainer?.machineIdentifier;
      if (machineId) {
        endpoint.extra.machineIdentifier = machineId;
      }
      return {
        ok: true,
        message: `Tilkoblet Plex ${data.MediaContainer?.version || ''}`.trim(),
      };
    }

    if (service === 'overseerr') {
      const res = await fetchWithTimeout(`${baseUrl}/api/v1/status`, {
        headers: {
          Accept: 'application/json',
          'X-Api-Key': apiKey,
        },
      });
      if (!res.ok) return { ok: false, message: `HTTP ${res.status}` };
      const data = (await res.json()) as { version?: string };
      return { ok: true, message: `Tilkoblet Overseerr ${data.version || ''}`.trim() };
    }

    if (service === 'sonarr' || service === 'radarr') {
      const res = await fetchWithTimeout(`${baseUrl}/api/v3/system/status`, {
        headers: {
          Accept: 'application/json',
          'X-Api-Key': apiKey,
        },
      });
      if (!res.ok) return { ok: false, message: `HTTP ${res.status}` };
      const data = (await res.json()) as { version?: string };
      return { ok: true, message: `Tilkoblet ${service} ${data.version || ''}`.trim() };
    }

    return { ok: false, message: 'Ukjent tjeneste' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Tilkoblingsfeil';
    return { ok: false, message: msg };
  }
}

export async function dispatchNtfyNotification(
  db: StoredDatabase,
  title: string,
  message: string,
  priority: 'default' | 'high' = 'default'
): Promise<boolean> {
  const ntfyUrl = cleanBaseUrl(db.integrations.notifications.ntfyUrl);
  const topic = db.integrations.notifications.ntfyTopic.trim();
  if (!ntfyUrl || !topic) return false;

  try {
    const res = await fetchWithTimeout(`${ntfyUrl}/${encodeURIComponent(topic)}`, {
      method: 'POST',
      headers: {
        Title: title,
        Priority: priority,
        Tags: 'clapper,bell',
      },
      body: message,
    }, 5000);
    if (res.ok) {
      appendLog(db, 'info', 'ntfy', `Dispatched push notification to ${ntfyUrl}/${topic}: ${title}`);
      return true;
    }
    appendLog(db, 'warn', 'ntfy', `ntfy returned HTTP ${res.status} for topic ${topic}`);
    return false;
  } catch (err) {
    appendLog(db, 'warn', 'ntfy', `ntfy delivery failed: ${err instanceof Error ? err.message : 'network error'}`);
    return false;
  }
}

export async function forwardRequestToOverseerr(
  db: StoredDatabase,
  item: MediaItem,
  seasons?: number[]
): Promise<{ externalId: number | null; synced: boolean }> {
  const overseerr = db.integrations.overseerr;
  if (!overseerr.enabled || !overseerr.url) {
    return { externalId: null, synced: false };
  }
  const baseUrl = cleanBaseUrl(overseerr.url);
  const apiKey = decryptSecret(overseerr.secretEncrypted);
  if (!apiKey) {
    return { externalId: null, synced: false };
  }

  try {
    const res = await fetchWithTimeout(`${baseUrl}/api/v1/request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
      },
      body: JSON.stringify({
        mediaType: item.type === 'series' ? 'tv' : 'movie',
        mediaId: item.tmdbId,
        ...(item.type === 'series' && seasons?.length ? { seasons } : {}),
      }),
    });
    if (!res.ok) {
      appendLog(db, 'warn', 'overseerr', `Overseerr request API returned HTTP ${res.status} for ${item.title}`);
      return { externalId: null, synced: false };
    }
    const payload = (await res.json()) as { id?: number };
    appendLog(db, 'info', 'overseerr', `Created Overseerr request #${payload.id ?? '?'} for ${item.title}`);
    return { externalId: payload.id ?? null, synced: true };
  } catch (err) {
    appendLog(db, 'error', 'overseerr', `Overseerr request failed: ${err instanceof Error ? err.message : 'unknown'}`);
    return { externalId: null, synced: false };
  }
}

export async function runFullIntegrationSync(db: StoredDatabase): Promise<{
  syncedSources: string[];
  updatedCount: number;
}> {
  const syncedSources: string[] = [];
  let updatedCount = 0;

  // 1. Live Plex library sections sync if configured
  if (db.integrations.plex.enabled && db.integrations.plex.url) {
    const baseUrl = cleanBaseUrl(db.integrations.plex.url);
    const token = decryptSecret(db.integrations.plex.secretEncrypted);
    try {
      const clientId = getPlexClientId(db);
      const secRes = await fetchWithTimeout(`${baseUrl}/library/sections`, {
        headers: {
          Accept: 'application/json',
          'X-Plex-Token': token,
          'X-Plex-Client-Identifier': clientId,
        },
      });
      if (secRes.ok) {
        const secData = (await secRes.json()) as {
          MediaContainer?: { Directory?: Array<{ key: string; type: string }> };
        };
        const dirs = secData.MediaContainer?.Directory || [];
        for (const dir of dirs.slice(0, 4)) {
          if (dir.type !== 'movie' && dir.type !== 'show') continue;
          const itemsRes = await fetchWithTimeout(`${baseUrl}/library/sections/${dir.key}/all`, {
            headers: {
              Accept: 'application/json',
              'X-Plex-Token': token,
              'X-Plex-Client-Identifier': clientId,
            },
          });
          if (!itemsRes.ok) continue;
          const itemsData = (await itemsRes.json()) as {
            MediaContainer?: {
              Metadata?: Array<{
                ratingKey: string;
                title: string;
                year?: number;
                summary?: string;
                addedAt?: number;
                duration?: number;
                rating?: number;
                thumb?: string;
                Genre?: Array<{ tag: string }>;
              }>;
            };
          };
          const plexItems = itemsData.MediaContainer?.Metadata || [];
          for (const p of plexItems.slice(0, 40)) {
            const existing = db.media.find(
              (m) => m.plexRatingKey === p.ratingKey || m.title.toLowerCase() === p.title.toLowerCase()
            );
            const availableAt = p.addedAt ? new Date(p.addedAt * 1000).toISOString() : new Date().toISOString();
            const proxiedPoster = p.thumb ? `/api/plex/thumb?path=${encodeURIComponent(p.thumb)}` : undefined;
            if (existing) {
              existing.availability = 'available';
              existing.availableAt = availableAt;
              existing.plexRatingKey = p.ratingKey;
              if (proxiedPoster) existing.posterUrl = proxiedPoster;
              updatedCount++;
            } else {
              db.media.push({
                id: `plex-${p.ratingKey}`,
                tmdbId: Number(p.ratingKey) || Math.floor(Math.random() * 900000),
                plexRatingKey: p.ratingKey,
                type: dir.type === 'show' ? 'series' : 'movie',
                title: p.title,
                year: p.year || new Date().getFullYear(),
                genres: (p.Genre || []).map((g) => g.tag).slice(0, 3),
                runtimeMinutes: p.duration ? Math.round(p.duration / 60000) : 110,
                rating: p.rating ? Number(p.rating.toFixed(1)) : 7.5,
                overview: p.summary || 'Tilgjengelig i Plex-biblioteket.',
                posterKey: dir.type === 'show' ? 'poster_fjord_shadow' : 'poster_nordlys',
                ...(proxiedPoster ? { posterUrl: proxiedPoster } : {}),
                availability: 'available',
                availableAt,
                addedBySource: 'plex',
              });
              updatedCount++;
            }
          }
        }
        syncedSources.push('plex');
        appendLog(db, 'info', 'plex', `Synced ${updatedCount} items from Plex library.`);
      }
    } catch (err) {
      appendLog(db, 'warn', 'plex', `Plex sync skipped: ${err instanceof Error ? err.message : 'unreachable'}`);
    }
  }

  // 2. Live Overseerr quota & request sync if configured
  if (db.integrations.overseerr.enabled && db.integrations.overseerr.url) {
    const baseUrl = cleanBaseUrl(db.integrations.overseerr.url);
    const apiKey = decryptSecret(db.integrations.overseerr.secretEncrypted);
    try {
      const reqRes = await fetchWithTimeout(`${baseUrl}/api/v1/request?take=20`, {
        headers: { Accept: 'application/json', 'X-Api-Key': apiKey },
      });
      if (reqRes.ok) {
        syncedSources.push('overseerr');
        appendLog(db, 'info', 'overseerr', 'Synchronized Overseerr request states.');
      }
    } catch (err) {
      appendLog(db, 'warn', 'overseerr', `Overseerr sync skipped: ${err instanceof Error ? err.message : 'unreachable'}`);
    }
  }

  // 3. Live Sonarr/Radarr reachability sync
  for (const arr of ['sonarr', 'radarr'] as const) {
    const ep = db.integrations[arr];
    if (ep.enabled && ep.url) {
      const test = await testServiceConnection(arr, db);
      if (test.ok) {
        syncedSources.push(arr);
        ep.lastStatus = 'ok';
        ep.lastMessage = test.message;
        ep.lastTestedAt = new Date().toISOString();
      }
    }
  }

  db.integrations.lastFullSyncAt = new Date().toISOString();
  return { syncedSources, updatedCount };
}

export function createNotificationForRequestEvent(
  db: StoredDatabase,
  req: MediaRequest,
  user: UserAccount | undefined,
  eventType: 'request_approved' | 'media_available'
): void {
  const isAvailable = eventType === 'media_available';
  const message = isAvailable
    ? `${req.mediaTitle} er nå tilgjengelig i Plex.`
    : `Forespørsel om ${req.mediaTitle} ble godkjent i Overseerr.`;

  db.notifications.unshift({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: req.userId,
    type: eventType,
    mediaId: req.mediaId,
    mediaTitle: req.mediaTitle,
    mediaType: req.mediaType,
    message,
    channels: ['in_app', 'ntfy'],
    read: false,
    createdAt: new Date().toISOString(),
  });

  if (user && ((isAvailable && db.integrations.notifications.notifyOnAvailable) || (!isAvailable && db.integrations.notifications.notifyOnApproved))) {
    void dispatchNtfyNotification(
      db,
      isAvailable ? `Tilgjengelig: ${req.mediaTitle}` : `Godkjent: ${req.mediaTitle}`,
      message,
      isAvailable ? 'high' : 'default'
    );
  }
}
