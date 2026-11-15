export type LanguageCode = 'no' | 'sv' | 'da' | 'de' | 'fr' | 'es' | 'en';

export type UserRole = 'admin' | 'user';

export type MediaType = 'movie' | 'series';

export type PremiereType = 'series_premiere' | 'season_premiere' | null;

export type MediaAvailability = 'available' | 'unavailable';

export type RequestStatus = 'pending' | 'approved' | 'downloading' | 'available' | 'declined';

export interface SeasonInfo {
  seasonNumber: number;
  episodeCount: number;
  availableEpisodes: number;
  monitored: boolean;
}

export interface MediaItem {
  id: string;
  tmdbId: number;
  tvdbId?: number;
  plexRatingKey?: string;
  type: MediaType;
  premiereType?: PremiereType;
  premiereDate?: string | null;
  title: string;
  originalTitle?: string;
  year: number;
  genres: string[];
  runtimeMinutes: number;
  rating: number;
  overview: string;
  posterKey: string;
  posterUrl?: string;
  backdropKey?: string;
  availability: MediaAvailability;
  availableAt: string | null;
  addedBySource?: 'plex' | 'radarr' | 'sonarr' | 'overseerr';
  qualityProfile?: string;
  seasons?: SeasonInfo[];
}

export interface UserAccount {
  id: string;
  plexId: string;
  username: string;
  email: string;
  avatarInitials: string;
  role: UserRole;
  hasPlexServerAccess: boolean;
  language: LanguageCode;
  movieQuotaLimit: number;
  movieQuotaUsed: number;
  tvQuotaLimit: number;
  tvQuotaUsed: number;
  lastLoginAt: string;
}

export interface MediaRequest {
  id: string;
  overseerrRequestId: number;
  mediaId: string;
  mediaTitle: string;
  mediaType: MediaType;
  year: number;
  posterKey: string;
  posterUrl?: string;
  userId: string;
  username: string;
  status: RequestStatus;
  requestedSeasons?: number[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | null;
  availableAt?: string | null;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'request_submitted' | 'request_approved' | 'media_available';
  mediaId: string;
  mediaTitle: string;
  mediaType: MediaType;
  message: string;
  channels: ('in_app' | 'ntfy' | 'fcm' | 'webhook')[];
  read: boolean;
  createdAt: string;
}

export interface BrandPalette {
  primary: string;
  primaryHover: string;
  contrast: string;
  accent: string;
  surfaceTint: string;
}

export interface BrandingConfig {
  appName: string;
  serverName?: string;
  logoDataUrl: string | null;
  palette: BrandPalette;
  updatedAt: string;
}

export interface ServiceEndpointView {
  enabled: boolean;
  url: string;
  hasSecret: boolean;
  maskedSecret: string;
  lastTestedAt: string | null;
  lastStatus: 'untested' | 'ok' | 'error';
  lastMessage: string;
  extra?: Record<string, string | number | boolean>;
}

export interface DiscoveredPlexServer {
  name: string;
  machineIdentifier: string;
  owned: boolean;
  connections: Array<{ uri: string; local: boolean; relay: boolean }>;
}

export interface IntegrationsPublicView {
  plex: ServiceEndpointView;
  overseerr: ServiceEndpointView;
  sonarr: ServiceEndpointView;
  radarr: ServiceEndpointView;
  notifications: {
    ntfyUrl: string;
    ntfyTopic: string;
    fcmEnabled: boolean;
    hasFcmKey: boolean;
    hasWebhookSecret: boolean;
    maskedWebhookSecret: string;
    notifyOnApproved: boolean;
    notifyOnAvailable: boolean;
  };
  lastFullSyncAt: string | null;
}

export interface OperationalLog {
  id: string;
  level: 'info' | 'warn' | 'error';
  source: 'plex' | 'overseerr' | 'sonarr' | 'radarr' | 'ntfy' | 'auth' | 'system';
  message: string;
  createdAt: string;
}

export interface BootstrapPayload {
  currentUser: UserAccount | null;
  ownerClaimed: boolean;
  discoveredPlexServers: DiscoveredPlexServer[];
  branding: BrandingConfig;
  media: MediaItem[];
  requests: MediaRequest[];
  notifications: AppNotification[];
  users: UserAccount[];
  integrations: IntegrationsPublicView | null;
  logs: OperationalLog[];
}
