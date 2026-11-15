import type { BrandingConfig, LanguageCode } from '../types';

export interface DockerGenOptions {
  domain: string;
  webPort: number;
  apiPort: number;
  ntfyPort: number;
  puid: number;
  pgid: number;
  timezone: string;
  includeNtfy: boolean;
  includeRedis: boolean;
}

export function generateDockerComposeYaml(opts: DockerGenOptions, appName: string): string {
  const safeSlug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'medianexus';
  return `services:
  ${safeSlug}:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ${safeSlug}
    restart: unless-stopped
    user: "${opts.puid}:${opts.pgid}"
    ports:
      - "${opts.apiPort}:3000"
    environment:
      NODE_ENV: production
      PORT: 3000
      TZ: ${opts.timezone}
      # Valgfrie: genereres automatisk i /app/data hvis de står tomme
      SESSION_SECRET: \${SESSION_SECRET:-}
      PLEX_CLIENT_ID: \${PLEX_CLIENT_ID:-}
    volumes:
      - ./data:/app/data
    networks:
      - media_internal
      - media_external
${
  opts.includeNtfy
    ? `
  ntfy:
    image: binwiederhier/ntfy:latest
    container_name: ${safeSlug}-ntfy
    restart: unless-stopped
    command: ["serve", "--cache-file", "/var/cache/ntfy/cache.db"]
    environment:
      TZ: ${opts.timezone}
      NTFY_BASE_URL: https://push.${opts.domain}
    ports:
      - "${opts.ntfyPort}:80"
    volumes:
      - ./data/ntfy/cache:/var/cache/ntfy
      - ./data/ntfy/etc:/etc/ntfy
    networks:
      - media_internal
      - media_external
`
    : ''
}
  caddy:
    image: caddy:2-alpine
    container_name: ${safeSlug}-proxy
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - ./data/caddy:/data
    depends_on:
      - ${safeSlug}
    networks:
      - media_external

networks:
  media_internal:
    driver: bridge
  media_external:
    driver: bridge`;
}

export function generateDockerEnvTemplate(opts: DockerGenOptions): string {
  return `# ${opts.domain} — Linux Docker Environment
TZ=${opts.timezone}
PUID=${opts.puid}
PGID=${opts.pgid}
PORT=3000

# Valgfrie nøkler: La stå tomme for automatisk generering per installasjon i /app/data
SESSION_SECRET=
PLEX_CLIENT_ID=`;
}

export function generateCaddyfile(opts: DockerGenOptions): string {
  return `${opts.domain} {
  encode zstd gzip
  reverse_proxy medianexus:3000
}
${
  opts.includeNtfy
    ? `
push.${opts.domain} {
  reverse_proxy ntfy:80
}`
    : ''
}`;
}

export function generateFullDevelopmentPrompt(branding: BrandingConfig, lang: LanguageCode): string {
  const isEn = lang === 'en';
  if (isEn) {
    return `# Production Development Prompt: ${branding.appName} (Web + Android + Linux Docker)

## 1. System Goal & Core Capabilities
Build a complete, self-hosted media overview and request system (${branding.appName}) running in Docker on Linux, integrating directly with **Plex**, **Sonarr**, **Radarr**, and **Overseerr / Seerr**.

- **Zero-Config Multi-Tenant Docker Boot**: Generates a per-instance \`PLEX_CLIENT_ID\` (UUID) and AES-256-GCM encryption secret automatically in \`/app/data\`. The first user signing in with Plex OAuth becomes \`admin\` and selects their own Plex Media Server.
- **Configurable Server Name**: Admin configures a custom server name reflected on the home spotlight (\`Recently added to <ServerName>\`).
- **Premiere Filters & Badges**: Filter and mark **Series Premieres** and **Season Premieres**.
- **Poster Banners**: Green bottom banner (Available + date/time) and Red bottom banner (Unavailable).
- **Dynamic Logo Branding**: Extracts WCAG AA palette (\`${branding.palette.primary}\` / \`${branding.palette.accent}\`) for Web and \`GET /api/branding\` (Android Material 3).`;
  }

  return `# Utviklingsprompt: ${branding.appName} (Web + Android + Linux Docker)

## 1. Overordnet mål og selvhosting
Utvikle et komplett, produksjonsklart medie- og request-system (${branding.appName}) som kjører i Docker på Linux og integreres med **Plex**, **Sonarr**, **Radarr** og **Overseerr / Seerr**.

- **Universell Docker-oppstart**: Genererer automatisk unik \`PLEX_CLIENT_ID\` og krypteringsnøkkel i \`/app/data\`. Den første brukeren som logger inn via Plex OAuth blir automatisk \`admin\` og velger sin egen Plex-server.
- **Tilpasset servernavn**: Admin velger servernavn slik at forsiden viser *«Nylig lagt til i <servernavn>»*.
- **Premierer**: Filtrering og merking for **Seriepremierer** og **Sesongpremierer**.
- **Statusbanner nederst på postere**: Grønn banner (Tilgjengelig + dato/tid) eller rød banner (Ikke tilgjengelig).
- **Dynamisk logo-fargepalett**: Ekstraherer fargepalett (${branding.palette.primary} / ${branding.palette.accent}) til Web og \`GET /api/branding\` (Android Material 3).`;
}

export const ANDROID_KOTLIN_SNIPPET = `// ThemeSync.kt — Henter fargepalett fra /api/branding og bygger Material 3-tema
@Composable
fun MediaNexusTheme(
    brandPalette: BrandPaletteDto,
    content: @Composable () -> Unit
) {
    val primary = Color(android.graphics.Color.parseColor(brandPalette.primary))
    val secondary = Color(android.graphics.Color.parseColor(brandPalette.accent))
    val onPrimary = Color(android.graphics.Color.parseColor(brandPalette.contrast))

    val colorScheme = darkColorScheme(
        primary = primary,
        onPrimary = onPrimary,
        secondary = secondary,
        background = Color(0xFF0B0F17),
        surface = Color(0xFF131924),
        onSurface = Color(0xFFF1F5F9)
    )
    MaterialTheme(colorScheme = colorScheme, content = content)
}`;

export const API_ENDPOINTS_SPEC = [
  { method: 'POST', path: '/api/auth/plex/pin', auth: 'Public', desc: 'Oppretter Plex OAuth PIN og returnerer innloggings-URL' },
  { method: 'GET', path: '/api/auth/plex/pin/:pinId', auth: 'Public', desc: 'Poller Plex token, sjekker servertilgang og oppretter sesjon' },
  { method: 'GET', path: '/api/branding', auth: 'Public', desc: 'Returnerer logo, appnavn, servernavn og fargepalett' },
  { method: 'GET', path: '/api/media', auth: 'Plex User', desc: 'Henter tilgjengelige og manglende titler fra Plex/Sonarr/Radarr' },
  { method: 'POST', path: '/api/requests', auth: 'Plex User', desc: 'Validerer Overseerr-kvote og sender film-/serieforspørsel' },
  { method: 'PATCH', path: '/api/user/language', auth: 'Plex User', desc: 'Lagrer valgt språk (no, sv, da, de, fr, es, en)' },
  { method: 'PATCH', path: '/api/admin/integrations', auth: 'Admin', desc: 'Krypterer (AES-256-GCM) og lagrer URL/nøkler for *arr + Plex' },
  { method: 'POST', path: '/api/admin/plex/select-server', auth: 'Admin', desc: 'Velger oppdaget Plex-server og tilkoblings-URI' },
  { method: 'POST', path: '/api/admin/branding', auth: 'Admin', desc: 'Lagrer logo, servernavn og ekstrahert fargepalett' },
  { method: 'POST', path: '/api/webhooks/:source', auth: 'Webhook Secret', desc: 'Mottar godkjenning og tilgjengelighet fra Overseerr/Sonarr/Radarr/Plex' },
];
