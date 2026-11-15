import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AppNotification,
  BrandingConfig,
  DiscoveredPlexServer,
  IntegrationsPublicView,
  MediaItem,
  MediaRequest,
  OperationalLog,
  UserAccount,
} from '../src/types.ts';
import { decryptSecret, encryptSecret, generateToken, maskSecret } from './crypto.ts';

export interface StoredIntegrationEndpoint {
  enabled: boolean;
  url: string;
  secretEncrypted: string;
  lastTestedAt: string | null;
  lastStatus: 'untested' | 'ok' | 'error';
  lastMessage: string;
  extra: Record<string, string | number | boolean>;
}

export interface StoredPlexServer extends DiscoveredPlexServer {
  accessTokenEncrypted?: string;
}

export interface StoredDatabase {
  ownerPlexId: string | null;
  discoveredPlexServers: StoredPlexServer[];
  users: UserAccount[];
  branding: BrandingConfig;
  integrations: {
    plex: StoredIntegrationEndpoint;
    overseerr: StoredIntegrationEndpoint;
    sonarr: StoredIntegrationEndpoint;
    radarr: StoredIntegrationEndpoint;
    notifications: {
      ntfyUrl: string;
      ntfyTopic: string;
      fcmEnabled: boolean;
      fcmServerKeyEncrypted: string;
      webhookSecretEncrypted: string;
      notifyOnApproved: boolean;
      notifyOnAvailable: boolean;
    };
    lastFullSyncAt: string | null;
  };
  media: MediaItem[];
  requests: MediaRequest[];
  notifications: AppNotification[];
  logs: OperationalLog[];
  sessions: Record<string, { userId: string; createdAt: string }>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createSeedStore(): StoredDatabase {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
  const daysAgo = (d: number) => new Date(now - d * 86400 * 1000).toISOString();

  const defaultUsers: UserAccount[] = [
    {
      id: 'usr-admin',
      plexId: 'plex-1001',
      username: 'henrik_admin',
      email: 'admin@medianexus.local',
      avatarInitials: 'HA',
      role: 'admin',
      hasPlexServerAccess: true,
      language: 'no',
      movieQuotaLimit: 10,
      movieQuotaUsed: 2,
      tvQuotaLimit: 5,
      tvQuotaUsed: 1,
      lastLoginAt: hoursAgo(1),
    },
    {
      id: 'usr-standard',
      plexId: 'plex-2042',
      username: 'astrid_plex',
      email: 'astrid@medianexus.local',
      avatarInitials: 'AP',
      role: 'user',
      hasPlexServerAccess: true,
      language: 'no',
      movieQuotaLimit: 5,
      movieQuotaUsed: 2,
      tvQuotaLimit: 3,
      tvQuotaUsed: 1,
      lastLoginAt: hoursAgo(4),
    },
  ];

  const defaultMedia: MediaItem[] = [
    {
      id: 'med-nordlys',
      tmdbId: 940551,
      plexRatingKey: '10421',
      type: 'movie',
      title: 'Nordlys: Ekspedisjonen',
      originalTitle: 'Aurora: The Expedition',
      year: 2026,
      genres: ['Sci-Fi', 'Drama', 'Thriller'],
      runtimeMinutes: 138,
      rating: 8.4,
      overview:
        'En isolert forskningsstasjon i de norske fjellene fanger opp et uforklarlig geomagnetisk signal som endrer kommunikasjonen med omverdenen for alltid.',
      posterKey: 'poster_nordlys',
      backdropKey: 'hero_cinema_backdrop',
      availability: 'available',
      availableAt: hoursAgo(3),
      addedBySource: 'plex',
      qualityProfile: '4K HDR10 · Remux',
    },
    {
      id: 'med-fjord-shadow',
      tmdbId: 214998,
      tvdbId: 418920,
      plexRatingKey: '20811',
      type: 'series',
      premiereType: 'season_premiere',
      premiereDate: daysAgo(2),
      title: 'Skygger ved fjorden',
      originalTitle: 'Fjord Shadows',
      year: 2025,
      genres: ['Krim', 'Mystery', 'Nordic Noir'],
      runtimeMinutes: 52,
      rating: 8.7,
      overview:
        'Når en forlatt fiskebåt driver inn i Hardangerfjorden i tett morgentåke, må etterforsker Ingrid Solberg nøste opp en tretti år gammel hemmelighet.',
      posterKey: 'poster_fjord_shadow',
      availability: 'available',
      availableAt: daysAgo(2),
      addedBySource: 'plex',
      qualityProfile: '1080p WEB-DL',
      seasons: [
        { seasonNumber: 1, episodeCount: 8, availableEpisodes: 8, monitored: true },
        { seasonNumber: 2, episodeCount: 8, availableEpisodes: 8, monitored: true },
      ],
    },
    {
      id: 'med-solaris-orbit',
      tmdbId: 882104,
      type: 'movie',
      title: 'Solaris Orbit',
      originalTitle: 'Solaris Orbit',
      year: 2026,
      genres: ['Sci-Fi', 'Eventyr'],
      runtimeMinutes: 154,
      rating: 8.9,
      overview:
        'Den største roterende romstasjonen i bane rundt Europa mister stabilitet samtidig som mannskapet forsøker å berge ti års klimadata.',
      posterKey: 'poster_solaris_orbit',
      availability: 'unavailable',
      availableAt: null,
      addedBySource: 'overseerr',
      qualityProfile: '4K / 1080p',
    },
    {
      id: 'med-midnight-harbor',
      tmdbId: 245011,
      tvdbId: 441203,
      plexRatingKey: '20944',
      type: 'series',
      premiereType: 'series_premiere',
      premiereDate: daysAgo(6),
      title: 'Midnattshavnen',
      originalTitle: 'Midnight Harbor',
      year: 2024,
      genres: ['Drama', 'Krim'],
      runtimeMinutes: 48,
      rating: 8.1,
      overview:
        'En regntung havneby blir arena for et oppgjør mellom lokale tollere og et internasjonalt smuglernettverk.',
      posterKey: 'poster_midnight_harbor',
      availability: 'available',
      availableAt: daysAgo(6),
      addedBySource: 'plex',
      qualityProfile: '1080p BluRay',
      seasons: [
        { seasonNumber: 1, episodeCount: 10, availableEpisodes: 10, monitored: true },
      ],
    },
    {
      id: 'med-obsidian-crown',
      tmdbId: 791330,
      type: 'movie',
      title: 'Obsidiankronen',
      originalTitle: 'The Obsidian Crown',
      year: 2025,
      genres: ['Historisk', 'Drama'],
      runtimeMinutes: 146,
      rating: 7.9,
      overview:
        'Et dramatisk kammerspill lagt til en værhard nordatlantisk festning på 1600-tallet hvor maktkampen mellom arvinger avgjøres før vinterstormen treffer.',
      posterKey: 'poster_obsidian_crown',
      availability: 'unavailable',
      availableAt: null,
      addedBySource: 'radarr',
      qualityProfile: '1080p / 4K',
    },
    {
      id: 'med-arctic-signal',
      tmdbId: 259102,
      tvdbId: 459001,
      type: 'series',
      premiereType: 'series_premiere',
      premiereDate: daysAgo(-7),
      title: 'Arktisk Signal',
      originalTitle: 'Arctic Signal',
      year: 2026,
      genres: ['Thriller', 'Spionasje'],
      runtimeMinutes: 55,
      rating: 8.5,
      overview:
        'Under den kalde krigens siste vinter avslører en avsidesliggende radarstasjon på Svalbard et dobbeltspill på høyeste politiske nivå.',
      posterKey: 'poster_arctic_signal',
      availability: 'unavailable',
      availableAt: null,
      addedBySource: 'sonarr',
      qualityProfile: '1080p WEB-DL',
      seasons: [
        { seasonNumber: 1, episodeCount: 6, availableEpisodes: 0, monitored: true },
        { seasonNumber: 2, episodeCount: 6, availableEpisodes: 0, monitored: false },
      ],
    },
    {
      id: 'med-bergen-echo',
      tmdbId: 912044,
      plexRatingKey: '10887',
      type: 'movie',
      title: 'Ekko fra vest',
      originalTitle: 'Western Echo',
      year: 2024,
      genres: ['Drama', 'Musikk'],
      runtimeMinutes: 118,
      rating: 7.8,
      overview:
        'En lydtekniker vender tilbake til vestlandskysten for å restaurere glemte arkivopptak, men oppdager historien bak farens forsvinning.',
      posterKey: 'poster_fjord_shadow',
      availability: 'available',
      availableAt: daysAgo(12),
      addedBySource: 'plex',
      qualityProfile: '1080p BluRay',
    },
    {
      id: 'med-komet-9',
      tmdbId: 963201,
      type: 'movie',
      title: 'Komet 9: Retur',
      originalTitle: 'Comet 9: Return',
      year: 2026,
      genres: ['Sci-Fi', 'Thriller'],
      runtimeMinutes: 129,
      rating: 8.2,
      overview:
        'Når en automatisert gruvesonde vender tilbake tidligere enn beregnet, må bakkekontrollen ta en umulig avgjørelse før landing.',
      posterKey: 'poster_solaris_orbit',
      availability: 'unavailable',
      availableAt: null,
      addedBySource: 'overseerr',
      qualityProfile: '4K HDR',
    },
    {
      id: 'med-kystvakt-nord',
      tmdbId: 271490,
      tvdbId: 472110,
      type: 'series',
      premiereType: 'season_premiere',
      premiereDate: daysAgo(-3),
      title: 'Kystvakt: Nord (Sesong 3)',
      originalTitle: 'Coast Guard North',
      year: 2026,
      genres: ['Action', 'Drama'],
      runtimeMinutes: 46,
      rating: 8.3,
      overview:
        'Den tredje sesongen åpner med en dramatisk redningsaksjon i Barentshavet når et forskningsskip mister motorkraften i full storm.',
      posterKey: 'poster_midnight_harbor',
      availability: 'unavailable',
      availableAt: null,
      addedBySource: 'sonarr',
      qualityProfile: '1080p WEB-DL',
      seasons: [
        { seasonNumber: 1, episodeCount: 8, availableEpisodes: 8, monitored: true },
        { seasonNumber: 2, episodeCount: 8, availableEpisodes: 8, monitored: true },
        { seasonNumber: 3, episodeCount: 8, availableEpisodes: 0, monitored: true },
      ],
    },
  ];

  const defaultRequests: MediaRequest[] = [
    {
      id: 'req-401',
      overseerrRequestId: 401,
      mediaId: 'med-nordlys',
      mediaTitle: 'Nordlys: Ekspedisjonen',
      mediaType: 'movie',
      year: 2026,
      posterKey: 'poster_nordlys',
      userId: 'usr-standard',
      username: 'astrid_plex',
      status: 'available',
      createdAt: daysAgo(1),
      updatedAt: hoursAgo(3),
      approvedAt: hoursAgo(12),
      availableAt: hoursAgo(3),
    },
    {
      id: 'req-402',
      overseerrRequestId: 402,
      mediaId: 'med-obsidian-crown',
      mediaTitle: 'Obsidiankronen',
      mediaType: 'movie',
      year: 2025,
      posterKey: 'poster_obsidian_crown',
      userId: 'usr-standard',
      username: 'astrid_plex',
      status: 'approved',
      createdAt: hoursAgo(9),
      updatedAt: hoursAgo(5),
      approvedAt: hoursAgo(5),
      availableAt: null,
    },
    {
      id: 'req-403',
      overseerrRequestId: 403,
      mediaId: 'med-arctic-signal',
      mediaTitle: 'Arktisk Signal',
      mediaType: 'series',
      year: 2026,
      posterKey: 'poster_arctic_signal',
      userId: 'usr-standard',
      username: 'astrid_plex',
      status: 'pending',
      requestedSeasons: [1],
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
      approvedAt: null,
      availableAt: null,
    },
  ];

  const defaultNotifications: AppNotification[] = [
    {
      id: 'notif-1',
      userId: 'usr-standard',
      type: 'media_available',
      mediaId: 'med-nordlys',
      mediaTitle: 'Nordlys: Ekspedisjonen',
      mediaType: 'movie',
      message: 'Nordlys: Ekspedisjonen er nå tilgjengelig i Plex.',
      channels: ['in_app', 'ntfy'],
      read: false,
      createdAt: hoursAgo(3),
    },
    {
      id: 'notif-2',
      userId: 'usr-standard',
      type: 'request_approved',
      mediaId: 'med-obsidian-crown',
      mediaTitle: 'Obsidiankronen',
      mediaType: 'movie',
      message: 'Forespørsel om Obsidiankronen ble godkjent i Overseerr.',
      channels: ['in_app', 'ntfy'],
      read: true,
      createdAt: hoursAgo(5),
    },
  ];

  return {
    ownerPlexId: null,
    discoveredPlexServers: [],
    users: defaultUsers,
    branding: {
      appName: 'MediaNexus',
      serverName: 'Plex',
      logoDataUrl: null,
      palette: {
        primary: '#E5A00D',
        primaryHover: '#F5B526',
        contrast: '#0B0F17',
        accent: '#38BDF8',
        surfaceTint: 'rgba(229, 160, 13, 0.08)',
      },
      updatedAt: hoursAgo(24),
    },
    integrations: {
      plex: {
        enabled: false,
        url: '',
        secretEncrypted: '',
        lastTestedAt: null,
        lastStatus: 'untested',
        lastMessage: 'Ikke konfigurert',
        extra: {
          serverName: 'Plex',
          machineIdentifier: '',
          clientId: process.env.PLEX_CLIENT_ID || crypto.randomUUID(),
        },
      },
      overseerr: {
        enabled: false,
        url: '',
        secretEncrypted: '',
        lastTestedAt: null,
        lastStatus: 'untested',
        lastMessage: 'Ikke konfigurert',
        extra: { defaultMovieQuota: 5, defaultTvQuota: 3 },
      },
      sonarr: {
        enabled: false,
        url: '',
        secretEncrypted: '',
        lastTestedAt: null,
        lastStatus: 'untested',
        lastMessage: 'Ikke konfigurert',
        extra: { rootFolder: '/tv', qualityProfile: 'HD-1080p' },
      },
      radarr: {
        enabled: false,
        url: '',
        secretEncrypted: '',
        lastTestedAt: null,
        lastStatus: 'untested',
        lastMessage: 'Ikke konfigurert',
        extra: { rootFolder: '/movies', qualityProfile: '4K / HD-1080p' },
      },
      notifications: {
        ntfyUrl: 'https://ntfy.sh',
        ntfyTopic: 'medianexus-alerts',
        fcmEnabled: false,
        fcmServerKeyEncrypted: '',
        webhookSecretEncrypted: encryptSecret(generateToken(16)),
        notifyOnApproved: true,
        notifyOnAvailable: true,
      },
      lastFullSyncAt: null,
    },
    media: defaultMedia,
    requests: defaultRequests,
    notifications: defaultNotifications,
    logs: [
      {
        id: 'log-init',
        level: 'info',
        source: 'system',
        message: 'MediaNexus backend initialized with local encrypted secret store.',
        createdAt: hoursAgo(24),
      },
    ],
    sessions: {},
  };
}

function createCleanProductionStore(): StoredDatabase {
  const base = createSeedStore();
  base.ownerPlexId = null;
  base.discoveredPlexServers = [];
  base.users = [];
  base.media = [];
  base.requests = [];
  base.notifications = [];
  base.sessions = {};
  base.logs = [
    {
      id: 'log-init',
      level: 'info',
      source: 'system',
      message: 'MediaNexus initialized — ready for first Plex administrator sign-in.',
      createdAt: new Date().toISOString(),
    },
  ];
  return base;
}

let cachedDb: StoredDatabase | null = null;

export function loadStore(): StoredDatabase {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const useCleanProd =
      process.env.NODE_ENV === 'production' && process.env.DEMO_SEED !== 'true';
    const initial = useCleanProd ? createCleanProductionStore() : createSeedStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    cachedDb = initial;
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoredDatabase;
    // Backfill premiere markings on existing seeded series if store.json pre-existed
    const seed = createSeedStore();
    for (const seedItem of seed.media) {
      const existing = parsed.media.find((m) => m.id === seedItem.id);
      if (existing && seedItem.premiereType && !existing.premiereType) {
        existing.premiereType = seedItem.premiereType;
        existing.premiereDate = seedItem.premiereDate;
      } else if (!existing && seedItem.id === 'med-kystvakt-nord') {
        parsed.media.push(seedItem);
      }
    }
    if (parsed.ownerPlexId === undefined) {
      parsed.ownerPlexId = null;
    }
    if (!Array.isArray(parsed.discoveredPlexServers)) {
      parsed.discoveredPlexServers = [];
    }
    if (!parsed.integrations.plex.extra.clientId) {
      parsed.integrations.plex.extra.clientId =
        process.env.PLEX_CLIENT_ID || crypto.randomUUID();
    }
    if (!parsed.branding.serverName) {
      parsed.branding.serverName = String(parsed.integrations?.plex?.extra?.serverName || 'Plex');
    }
    cachedDb = parsed;
    return cachedDb;
  } catch {
    const seed = createSeedStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    cachedDb = seed;
    return seed;
  }
}

export function saveStore(db: StoredDatabase): void {
  cachedDb = db;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function appendLog(
  db: StoredDatabase,
  level: OperationalLog['level'],
  source: OperationalLog['source'],
  message: string
): void {
  db.logs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    level,
    source,
    message,
    createdAt: new Date().toISOString(),
  });
  if (db.logs.length > 100) {
    db.logs = db.logs.slice(0, 100);
  }
}

export function toPublicDiscoveredServers(db: StoredDatabase): DiscoveredPlexServer[] {
  return (db.discoveredPlexServers || []).map((s) => ({
    name: s.name,
    machineIdentifier: s.machineIdentifier,
    owned: s.owned,
    connections: s.connections,
  }));
}

export function resetStoreToFreshSetup(): StoredDatabase {
  const useCleanProd =
    process.env.NODE_ENV === 'production' && process.env.DEMO_SEED !== 'true';
  const fresh = useCleanProd ? createCleanProductionStore() : createSeedStore();
  fresh.users = [];
  fresh.requests = [];
  fresh.notifications = [];
  fresh.sessions = {};
  fresh.ownerPlexId = null;
  fresh.discoveredPlexServers = [];
  fresh.branding.serverName = 'Plex';
  fresh.integrations.plex.enabled = false;
  fresh.integrations.plex.url = '';
  fresh.integrations.plex.secretEncrypted = '';
  fresh.integrations.plex.extra.serverName = 'Plex';
  fresh.integrations.plex.extra.machineIdentifier = '';
  fresh.integrations.plex.lastStatus = 'untested';
  fresh.integrations.plex.lastMessage = 'Ikke konfigurert';
  saveStore(fresh);
  return fresh;
}

export function toPublicIntegrations(db: StoredDatabase): IntegrationsPublicView {
  const mapEndpoint = (ep: StoredIntegrationEndpoint) => ({
    enabled: ep.enabled,
    url: ep.url,
    hasSecret: Boolean(decryptSecret(ep.secretEncrypted)),
    maskedSecret: maskSecret(ep.secretEncrypted, true),
    lastTestedAt: ep.lastTestedAt,
    lastStatus: ep.lastStatus,
    lastMessage: ep.lastMessage,
    extra: ep.extra,
  });

  return {
    plex: mapEndpoint(db.integrations.plex),
    overseerr: mapEndpoint(db.integrations.overseerr),
    sonarr: mapEndpoint(db.integrations.sonarr),
    radarr: mapEndpoint(db.integrations.radarr),
    notifications: {
      ntfyUrl: db.integrations.notifications.ntfyUrl,
      ntfyTopic: db.integrations.notifications.ntfyTopic,
      fcmEnabled: db.integrations.notifications.fcmEnabled,
      hasFcmKey: Boolean(decryptSecret(db.integrations.notifications.fcmServerKeyEncrypted)),
      hasWebhookSecret: Boolean(decryptSecret(db.integrations.notifications.webhookSecretEncrypted)),
      maskedWebhookSecret: maskSecret(db.integrations.notifications.webhookSecretEncrypted, true),
      notifyOnApproved: db.integrations.notifications.notifyOnApproved,
      notifyOnAvailable: db.integrations.notifications.notifyOnAvailable,
    },
    lastFullSyncAt: db.integrations.lastFullSyncAt,
  };
}
