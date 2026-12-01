import nodemailer from 'nodemailer';
import type { EmailEvent, EmailSettingsView, MediaRequest, UserAccount } from '../src/types.ts';
import { EMAIL_EVENTS, LOGO_TOKEN, renderTemplate, textToHtml, textWithoutLogo } from '../src/utils/emailTemplate.ts';
import { arrEpisodes, serviceFor } from './arr.ts';
import { decryptSecret, encryptSecret, maskSecret } from './crypto.ts';
import { quotaText } from './quota.ts';
import { appendLog, isEndpointReady, saveStore, type StoredDatabase, type StoredEmailSettings } from './store.ts';
import { getDetails, isTmdbReady } from './tmdb.ts';

const EVENTS: EmailEvent[] = ['request_created', 'request_approved', 'request_declined', 'request_available'];

export function toPublicEmail(db: StoredDatabase): EmailSettingsView {
  const e = db.email;
  return {
    enabled: e.enabled,
    provider: e.provider,
    host: e.host,
    port: e.port,
    security: e.security,
    username: e.username,
    hasPassword: Boolean(decryptSecret(e.passwordEncrypted)),
    maskedPassword: maskSecret(e.passwordEncrypted, true),
    fromName: e.fromName,
    fromAddress: e.fromAddress,
    adminRecipients: e.adminRecipients,
    publicUrl: e.publicUrl,
    templates: e.templates,
  };
}

type EmailPatch = Partial<Omit<EmailSettingsView, 'hasPassword' | 'maskedPassword'>> & { password?: string };

/** Returns the settings with the patch from the admin form applied (does not save). */
export function applyEmailPatch(current: StoredEmailSettings, body: unknown): StoredEmailSettings {
  const p = (body || {}) as EmailPatch;
  const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v.trim() : fallback);
  const next: StoredEmailSettings = {
    ...current,
    templates: { ...current.templates },
    enabled: typeof p.enabled === 'boolean' ? p.enabled : current.enabled,
    provider: p.provider === 'smtp' || p.provider === 'gmail' ? p.provider : current.provider,
    host: str(p.host, current.host),
    port: p.port !== undefined && Number.isFinite(Number(p.port)) ? Math.round(Number(p.port)) : current.port,
    security: p.security === 'ssl' || p.security === 'starttls' || p.security === 'none' ? p.security : current.security,
    username: str(p.username, current.username),
    fromName: str(p.fromName, current.fromName),
    fromAddress: str(p.fromAddress, current.fromAddress),
    adminRecipients: str(p.adminRecipients, current.adminRecipients),
    publicUrl: str(p.publicUrl, current.publicUrl).replace(/\/+$/, ''),
  };
  if (typeof p.password === 'string' && p.password.trim() !== '') {
    // Gmail shows app passwords in groups of four ("abcd efgh ..."); spaces are not part of it.
    const pw = next.provider === 'gmail' ? p.password.replace(/\s+/g, '') : p.password;
    next.passwordEncrypted = encryptSecret(pw);
  }
  if (p.templates && typeof p.templates === 'object') {
    for (const ev of EVENTS) {
      const t = p.templates[ev];
      if (!t) continue;
      next.templates[ev] = {
        enabled: typeof t.enabled === 'boolean' ? t.enabled : current.templates[ev].enabled,
        subject: typeof t.subject === 'string' ? t.subject : current.templates[ev].subject,
        body: typeof t.body === 'string' ? t.body : current.templates[ev].body,
      };
    }
  }
  return next;
}

function createTransport(e: StoredEmailSettings) {
  const auth = e.username ? { user: e.username, pass: decryptSecret(e.passwordEncrypted) } : undefined;
  if (e.provider === 'gmail') {
    return nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth });
  }
  return nodemailer.createTransport({
    host: e.host,
    port: e.port,
    secure: e.security === 'ssl',
    requireTLS: e.security === 'starttls',
    ignoreTLS: e.security === 'none',
    auth,
  });
}

function fromHeader(e: StoredEmailSettings): string {
  const address = e.fromAddress || e.username;
  return e.fromName ? `"${e.fromName.replace(/"/g, '')}" <${address}>` : address;
}

function checkConfigured(e: StoredEmailSettings): string | null {
  if (e.provider === 'gmail') {
    if (!e.username) return 'Gmail-adresse mangler';
    if (!decryptSecret(e.passwordEncrypted)) return 'App-passord mangler';
  } else {
    if (!e.host) return 'SMTP-server mangler';
    if (!e.fromAddress && !e.username) return 'Avsenderadresse mangler';
  }
  return null;
}

/** Turns nodemailer errors into something an admin can act on. */
function explainError(err: unknown, e: StoredEmailSettings): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/Invalid login|Username and Password not accepted|535/i.test(msg)) {
    return e.provider === 'gmail'
      ? 'Gmail avviste innloggingen. Bruk et app-passord (krever totrinnsbekreftelse), ikke det vanlige passordet.'
      : `Innlogging avvist av SMTP-serveren: ${msg}`;
  }
  if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH/i.test(msg)) return `Får ikke kontakt med SMTP-serveren: ${msg}`;
  if (/wrong version number|SSL routines/i.test(msg)) return 'Feil sikkerhetsvalg for porten (prøv SSL/TLS for port 465 og STARTTLS for 587).';
  return msg;
}

const LOGO_CID = 'logo@plexguide';

/** Logo for the <logo> macro: the e-mail logo, else the main logo unless it is SVG (not shown by mail clients). */
export function emailLogo(db: StoredDatabase): string | null {
  if (db.branding.emailLogoDataUrl) return db.branding.emailLogoDataUrl;
  const main = db.branding.logoDataUrl;
  return main && !main.startsWith('data:image/svg') ? main : null;
}

export async function sendEmail(
  settings: StoredEmailSettings,
  to: string[],
  subject: string,
  text: string,
  logoDataUrl?: string | null
): Promise<void> {
  const problem = checkConfigured(settings);
  if (problem) throw new Error(problem);
  if (to.length === 0) throw new Error('Ingen mottaker');
  // The logo is attached and referenced by Content-ID; webmail blocks data: URLs in <img>.
  const useLogo = Boolean(logoDataUrl) && text.includes(LOGO_TOKEN);
  try {
    await createTransport(settings).sendMail({
      from: fromHeader(settings),
      to: to.join(', '),
      subject: textWithoutLogo(subject),
      text: textWithoutLogo(text),
      html: textToHtml(text, useLogo ? `cid:${LOGO_CID}` : undefined),
      attachments: useLogo ? [{ filename: 'logo', path: logoDataUrl!, cid: LOGO_CID }] : [],
    });
  } catch (err) {
    throw new Error(explainError(err, settings));
  }
}

function adminRecipients(db: StoredDatabase): string[] {
  const configured = db.email.adminRecipients
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.includes('@'));
  if (configured.length) return configured;
  return db.users.filter((u) => u.role === 'admin' && u.email).map((u) => u.email);
}

// --- Macro values -----------------------------------------------------------

function locale(db: StoredDatabase): string {
  return { no: 'nb-NO', sv: 'sv-SE', da: 'da-DK', fi: 'fi-FI', en: 'en-GB' }[db.settings.defaultLanguage];
}

function formatDateTime(db: StoredDatabase, iso?: string | null): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale(db), {
    dateStyle: 'long',
    timeStyle: 'short',
    hour12: db.settings.timeFormat === '12h',
  }).format(new Date(iso));
}

function formatDate(db: StoredDatabase, iso?: string | null): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale(db), { dateStyle: 'long' }).format(new Date(iso));
}

const code = (s: number, e: number) => `S${String(s).padStart(2, '0')}E${String(e).padStart(2, '0')}`;
/** Calendar day in the server's time zone (TZ), not UTC, so a release just after midnight counts as that day. */
const dayOf = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

/**
 * Episode information for a series wish: what is on the server, and the next episode that has not
 * aired yet. The next episode is left out when everything has aired, or when the rest of the season
 * comes out on the same day as what is already there (a whole season released at once).
 */
async function seriesEpisodeInfo(db: StoredDatabase, req: MediaRequest) {
  const service = serviceFor('sonarr', req.is4k);
  if (!req.arrId || !isEndpointReady(db.integrations[service])) return {};
  const all = await arrEpisodes(db, service, req.arrId);
  const seasons = req.requestedSeasons?.length ? req.requestedSeasons : [...new Set(all.map((e) => e.seasonNumber))].filter((n) => n > 0);
  const episodes = all.filter((e) => seasons.includes(e.seasonNumber)).sort((a, b) => a.seasonNumber - b.seasonNumber || a.episodeNumber - b.episodeNumber);

  const withFile = episodes.filter((e) => e.hasFile);
  const bySeason = new Map<number, number[]>();
  for (const e of withFile) bySeason.set(e.seasonNumber, [...(bySeason.get(e.seasonNumber) || []), e.episodeNumber]);
  const available = [...bySeason.entries()]
    .map(([s, eps]) => {
      const first = Math.min(...eps);
      const last = Math.max(...eps);
      const range = first === last ? code(s, first) : `${code(s, first)}–${code(s, last)}`;
      return `${range} (${eps.length} ${eps.length === 1 ? 'episode' : 'episoder'})`;
    })
    .join(', ');

  const now = new Date().toISOString();
  const aired = episodes.filter((e) => e.airDateUtc && e.airDateUtc <= now);
  const next = episodes.find((e) => e.airDateUtc && e.airDateUtc > now);
  const lastAiredDay = aired.length ? dayOf(aired[aired.length - 1].airDateUtc!) : null;
  const showNext = next && dayOf(next.airDateUtc!) !== lastAiredDay;

  return {
    tilgjengelige_episoder: available,
    neste_episode: showNext ? `${code(next.seasonNumber, next.episodeNumber)}${next.title ? ` «${next.title}»` : ''}` : '',
    neste_episode_tittel: showNext ? next.title || '' : '',
    tid_for_neste_episode: showNext ? formatDateTime(db, next.airDateUtc) : '',
  };
}

const STATUS_TEXT: Record<MediaRequest['status'], string> = {
  pending: 'Venter på godkjenning',
  approved: 'Godkjent',
  downloading: 'Lastes ned',
  available: 'Tilgjengelig',
  declined: 'Avslått',
  failed: 'Feilet',
};

export async function requestMacroValues(db: StoredDatabase, req: MediaRequest): Promise<Record<string, string>> {
  const user = db.users.find((u) => u.id === req.userId);
  const values: Record<string, string> = {
    logo: emailLogo(db) ? LOGO_TOKEN : '',
    brukernavn: req.username,
    epost: user?.email || '',
    tittel: req.mediaTitle,
    type: req.mediaType === 'movie' ? 'film' : 'serie',
    år: String(req.year || ''),
    sesonger: req.mediaType === 'series' ? (req.requestedSeasons || []).join(', ') : '',
    kvalitet: req.is4k ? '4K' : 'Standard',
    status: STATUS_TEXT[req.status],
    ønsket_dato: formatDateTime(db, req.createdAt),
    godkjent_dato: formatDateTime(db, req.approvedAt),
    tilgjengelig_dato: formatDateTime(db, req.availableAt),
    kvote_igjen: user ? quotaText(db, user, req.mediaType) : '',
    ventende_ønsker: String(db.requests.filter((r) => r.status === 'pending').length),
    servernavn: db.branding.serverName || 'Plex',
    appnavn: db.branding.appName,
    lenke: db.email.publicUrl,
    tmdb_lenke: `https://www.themoviedb.org/${req.mediaType === 'movie' ? 'movie' : 'tv'}/${req.tmdbId}`,
    plakat_url: req.posterUrl || '',
  };

  if (isTmdbReady(db) && req.tmdbId) {
    try {
      const d = await getDetails(db, req.mediaType, req.tmdbId, db.settings.defaultLanguage);
      values.tittel = d.title || values.tittel;
      values.originaltittel = d.originalTitle || '';
      values.beskrivelse = d.overview || '';
      values.sjangre = d.genres.join(', ');
      values.plakat_url = d.posterUrl || values.plakat_url;
      values.utgivelsesdato = formatDate(db, d.releaseDate);
    } catch {
      // keep what the request itself knows
    }
  }
  if (req.mediaType === 'series') {
    try {
      Object.assign(values, await seriesEpisodeInfo(db, req));
    } catch {
      // Sonarr unreachable: leave episode info empty
    }
  }
  return values;
}

/** Sends the e-mail for a wish event, if e-mail and that template are switched on. Never throws. */
export async function sendRequestEmail(db: StoredDatabase, event: EmailEvent, req: MediaRequest): Promise<void> {
  const settings = db.email;
  const template = settings.templates[event];
  // Say why nothing was sent, so it can be seen under Adminpanel → Systemlogg.
  const label = EMAIL_EVENTS.find((e) => e.id === event)?.label || event;
  if (!settings.enabled || !template?.enabled) {
    appendLog(
      db,
      'info',
      'email',
      settings.enabled
        ? `E-post «${label}» ble ikke sendt: malen er slått av (${req.mediaTitle}).`
        : `E-post «${label}» ble ikke sendt: «Send e-post» er slått av i Adminpanel → E-post (${req.mediaTitle}).`
    );
    saveStore(db);
    return;
  }

  let to: string[];
  if (event === 'request_created') {
    to = adminRecipients(db);
  } else {
    const user: UserAccount | undefined = db.users.find((u) => u.id === req.userId);
    to = user?.email ? [user.email] : [];
  }
  if (to.length === 0) {
    appendLog(db, 'warn', 'email', `Ingen e-postadresse for «${label}» (${req.mediaTitle}); e-post ikke sendt.`);
    saveStore(db);
    return;
  }

  try {
    const values = await requestMacroValues(db, req);
    const subject = renderTemplate(template.subject, values).replace(/\s+/g, ' ');
    await sendEmail(settings, to, subject, renderTemplate(template.body, values), emailLogo(db));
    appendLog(db, 'info', 'email', `E-post «${label}» sendt til ${to.join(', ')} (${req.mediaTitle}).`);
  } catch (err) {
    appendLog(db, 'error', 'email', `E-post «${label}» feilet: ${err instanceof Error ? err.message : err}`);
  }
  saveStore(db);
}
