import type { EmailEvent, EmailTemplate, LanguageCode, MediaRequest, QuotaPeriod } from '../types';

/**
 * E-mail templates use macros written as <name>, e.g. <username>. Every macro has an English name and a
 * Norwegian one (<brukernavn>); both work in every template, so templates from older versions keep working.
 * Conditional blocks:
 *   <if:next_episode>…</if>          kept only when the macro has a value   (Norwegian: <hvis:…>…</hvis>)
 *   <ifnot:next_episode>…</ifnot>    kept only when the macro is empty      (Norwegian: <hvisikke:…>…</hvisikke>)
 * Unknown <tags> are left untouched.
 *
 * Shared by the server (sending) and the admin panel (editor and preview).
 */

type Texts = Record<LanguageCode, string>;

export interface MacroInfo {
  /** English name, also the key in the values map. */
  name: string;
  /** Norwegian name. */
  no: string;
  description: Texts;
}

/** What <logo> renders to before the HTML step turns it into an image (and the text part drops it). */
export const LOGO_TOKEN = '[[logo]]';
/** Same for <cover>, the poster of the title. */
export const COVER_TOKEN = '[[cover]]';

export const EMAIL_MACROS: MacroInfo[] = [
  {
    name: 'logo',
    no: 'logo',
    description: {
      en: 'The e-mail logo as an image (from Logo & Palette). Only shown in the HTML part',
      no: 'E-postlogoen som bilde (fra Logo & Fargepalett). Vises bare i HTML-delen',
      sv: 'E-postlogotypen som bild (från Logo & Färgpalett). Visas bara i HTML-delen',
      da: 'E-mail-logoet som billede (fra Logo & Farvepalet). Vises kun i HTML-delen',
      fi: 'Sähköpostin logo kuvana (Logo & väripaletti). Näkyy vain HTML-osassa',
    },
  },
  {
    name: 'cover',
    no: 'cover',
    description: {
      en: 'The poster of the title as an image. Only shown in the HTML part',
      no: 'Plakaten til tittelen som bilde. Vises bare i HTML-delen',
      sv: 'Titelns affisch som bild. Visas bara i HTML-delen',
      da: 'Titlens plakat som billede. Vises kun i HTML-delen',
      fi: 'Nimikkeen juliste kuvana. Näkyy vain HTML-osassa',
    },
  },
  {
    name: 'username',
    no: 'brukernavn',
    description: {
      en: 'Plex username of the person who made the wish',
      no: 'Plex-brukernavnet til den som ønsket',
      sv: 'Plex-användarnamnet för den som önskade',
      da: 'Plex-brugernavnet på den, der ønskede',
      fi: 'Toiveen tehneen Plex-käyttäjänimi',
    },
  },
  {
    name: 'email',
    no: 'epost',
    description: {
      en: 'E-mail address of the person who made the wish',
      no: 'E-postadressen til den som ønsket',
      sv: 'E-postadressen till den som önskade',
      da: 'E-mailadressen på den, der ønskede',
      fi: 'Toiveen tehneen sähköpostiosoite',
    },
  },
  {
    name: 'title',
    no: 'tittel',
    description: {
      en: 'Title in the system language',
      no: 'Tittel på valgt systemspråk',
      sv: 'Titel på systemspråket',
      da: 'Titel på systemsproget',
      fi: 'Nimi järjestelmän kielellä',
    },
  },
  {
    name: 'original_title',
    no: 'originaltittel',
    description: { en: 'Original title', no: 'Originaltittel', sv: 'Originaltitel', da: 'Originaltitel', fi: 'Alkuperäinen nimi' },
  },
  {
    name: 'type',
    no: 'type',
    description: { en: 'movie or series', no: 'film eller serie', sv: 'film eller serie', da: 'film eller serie', fi: 'elokuva tai sarja' },
  },
  {
    name: 'year',
    no: 'år',
    description: { en: 'Release year', no: 'Utgivelsesår', sv: 'Utgivningsår', da: 'Udgivelsesår', fi: 'Julkaisuvuosi' },
  },
  {
    name: 'release_date',
    no: 'utgivelsesdato',
    description: {
      en: 'Release date (movie) or premiere date (series)',
      no: 'Utgivelsesdato (film) eller premieredato (serie)',
      sv: 'Releasedatum (film) eller premiärdatum (serie)',
      da: 'Udgivelsesdato (film) eller premieredato (serie)',
      fi: 'Julkaisupäivä (elokuva) tai ensi-iltapäivä (sarja)',
    },
  },
  {
    name: 'genres',
    no: 'sjangre',
    description: { en: 'Genres', no: 'Sjangre', sv: 'Genrer', da: 'Genrer', fi: 'Lajityypit' },
  },
  {
    name: 'overview',
    no: 'beskrivelse',
    description: {
      en: 'Plot / description',
      no: 'Handling / beskrivelse',
      sv: 'Handling / beskrivning',
      da: 'Handling / beskrivelse',
      fi: 'Juoni / kuvaus',
    },
  },
  {
    name: 'seasons',
    no: 'sesonger',
    description: {
      en: 'Requested seasons, e.g. “1, 2”',
      no: 'Ønskede sesonger, f.eks. «1, 2»',
      sv: 'Önskade säsonger, t.ex. ”1, 2”',
      da: 'Ønskede sæsoner, f.eks. »1, 2«',
      fi: 'Toivotut kaudet, esim. ”1, 2”',
    },
  },
  {
    name: 'reason',
    no: 'årsak',
    description: {
      en: 'Why the wish was declined, or why the user regrets it (empty when no reason was given)',
      no: 'Hvorfor ønsket ble avslått, eller hvorfor brukeren angrer (tom når ingen årsak ble skrevet)',
      sv: 'Varför önskemålet avslogs, eller varför användaren ångrar det (tom när ingen orsak angavs)',
      da: 'Hvorfor ønsket blev afvist, eller hvorfor brugeren fortryder det (tom, når der ikke blev skrevet en årsag)',
      fi: 'Miksi toive hylättiin tai miksi käyttäjä haluaa sen poistettavaksi (tyhjä, jos syytä ei annettu)',
    },
  },
  {
    name: 'answer',
    no: 'svar',
    description: {
      en: 'The administrator’s answer when deciding on a regretted wish (empty when none was written)',
      no: 'Svaret fra administrator på en angring (tom når ingen svar ble skrevet)',
      sv: 'Administratörens svar på en ånger (tom när inget svar skrevs)',
      da: 'Administratorens svar på en fortrydelse (tom, når der ikke blev skrevet et svar)',
      fi: 'Ylläpitäjän vastaus poistopyyntöön (tyhjä, jos vastausta ei kirjoitettu)',
    },
  },
  {
    name: 'quality',
    no: 'kvalitet',
    description: { en: 'Standard or 4K', no: 'Standard eller 4K', sv: 'Standard eller 4K', da: 'Standard eller 4K', fi: 'Vakio tai 4K' },
  },
  {
    name: 'status',
    no: 'status',
    description: {
      en: 'Status of the wish',
      no: 'Status på ønsket',
      sv: 'Önskemålets status',
      da: 'Ønskets status',
      fi: 'Toiveen tila',
    },
  },
  {
    name: 'requested_date',
    no: 'ønsket_dato',
    description: {
      en: 'When the wish was sent',
      no: 'Når ønsket ble sendt',
      sv: 'När önskemålet skickades',
      da: 'Hvornår ønsket blev sendt',
      fi: 'Milloin toive lähetettiin',
    },
  },
  {
    name: 'approved_date',
    no: 'godkjent_dato',
    description: {
      en: 'When the wish was approved',
      no: 'Når ønsket ble godkjent',
      sv: 'När önskemålet godkändes',
      da: 'Hvornår ønsket blev godkendt',
      fi: 'Milloin toive hyväksyttiin',
    },
  },
  {
    name: 'available_date',
    no: 'tilgjengelig_dato',
    description: {
      en: 'When the title became available',
      no: 'Når tittelen ble tilgjengelig',
      sv: 'När titeln blev tillgänglig',
      da: 'Hvornår titlen blev tilgængelig',
      fi: 'Milloin nimike tuli saataville',
    },
  },
  {
    name: 'available_episodes',
    no: 'tilgjengelige_episoder',
    description: {
      en: 'Episodes on the server, e.g. “S01E01–S01E03 (3 episodes)”',
      no: 'Episoder som er på serveren, f.eks. «S01E01–S01E03 (3 episoder)»',
      sv: 'Avsnitt som finns på servern, t.ex. ”S01E01–S01E03 (3 avsnitt)”',
      da: 'Afsnit på serveren, f.eks. »S01E01–S01E03 (3 afsnit)«',
      fi: 'Palvelimella olevat jaksot, esim. ”S01E01–S01E03 (3 jaksoa)”',
    },
  },
  {
    name: 'next_episode',
    no: 'neste_episode',
    description: {
      en: 'The next episode that has not aired yet, e.g. “S01E04 “Title””. Empty when all are out',
      no: 'Neste episode som ikke er sendt ennå, f.eks. «S01E04 «Tittel»». Tom når alle er ute',
      sv: 'Nästa avsnitt som inte har sänts ännu, t.ex. ”S01E04 ”Titel””. Tom när alla har sänts',
      da: 'Næste afsnit, der ikke er sendt endnu, f.eks. »S01E04 »Titel««. Tom, når alle er ude',
      fi: 'Seuraava jakso, jota ei ole vielä esitetty, esim. ”S01E04 ”Nimi””. Tyhjä, kun kaikki on julkaistu',
    },
  },
  {
    name: 'next_episode_title',
    no: 'neste_episode_tittel',
    description: {
      en: 'Title of the next episode',
      no: 'Tittel på neste episode',
      sv: 'Titel på nästa avsnitt',
      da: 'Titel på næste afsnit',
      fi: 'Seuraavan jakson nimi',
    },
  },
  {
    name: 'next_episode_time',
    no: 'tid_for_neste_episode',
    description: {
      en: 'Date and time of the next episode',
      no: 'Dato og klokkeslett for neste episode',
      sv: 'Datum och tid för nästa avsnitt',
      da: 'Dato og klokkeslæt for næste afsnit',
      fi: 'Seuraavan jakson päivä ja kellonaika',
    },
  },
  {
    name: 'quota_left',
    no: 'kvote_igjen',
    description: {
      en: 'How many wishes the user has left in the period',
      no: 'Hvor mange ønsker brukeren har igjen i perioden',
      sv: 'Hur många önskemål användaren har kvar i perioden',
      da: 'Hvor mange ønsker brugeren har tilbage i perioden',
      fi: 'Montako toivetta käyttäjällä on jäljellä jaksolla',
    },
  },
  {
    name: 'pending_requests',
    no: 'ventende_ønsker',
    description: {
      en: 'Number of wishes waiting for approval',
      no: 'Antall ønsker som venter på godkjenning',
      sv: 'Antal önskemål som väntar på godkännande',
      da: 'Antal ønsker, der venter på godkendelse',
      fi: 'Hyväksyntää odottavien toiveiden määrä',
    },
  },
  {
    name: 'server_name',
    no: 'servernavn',
    description: {
      en: 'Name of the Plex server',
      no: 'Navnet på Plex-serveren',
      sv: 'Namnet på Plex-servern',
      da: 'Navnet på Plex-serveren',
      fi: 'Plex-palvelimen nimi',
    },
  },
  {
    name: 'app_name',
    no: 'appnavn',
    description: { en: 'Name of the portal', no: 'Navnet på portalen', sv: 'Portalens namn', da: 'Portalens navn', fi: 'Portaalin nimi' },
  },
  {
    name: 'link',
    no: 'lenke',
    description: { en: 'Link to the portal', no: 'Lenke til portalen', sv: 'Länk till portalen', da: 'Link til portalen', fi: 'Linkki portaaliin' },
  },
  {
    name: 'tmdb_link',
    no: 'tmdb_lenke',
    description: {
      en: 'Link to the title on TMDB',
      no: 'Lenke til tittelen på TMDB',
      sv: 'Länk till titeln på TMDB',
      da: 'Link til titlen på TMDB',
      fi: 'Linkki nimikkeeseen TMDB:ssä',
    },
  },
  {
    name: 'poster_url',
    no: 'plakat_url',
    description: {
      en: 'Address of the poster image',
      no: 'Adresse til plakatbildet',
      sv: 'Adress till affischbilden',
      da: 'Adresse til plakatbilledet',
      fi: 'Julistekuvan osoite',
    },
  },
];

/** The macro name shown in the editor: Norwegian for Norwegian, English otherwise. */
export function macroName(macro: MacroInfo, lang: LanguageCode): string {
  return lang === 'no' ? macro.no : macro.name;
}

/** Keywords for conditional blocks as shown in the editor. */
export function conditionalKeywords(lang: LanguageCode): { ifKey: string; ifNotKey: string } {
  return lang === 'no' ? { ifKey: 'hvis', ifNotKey: 'hvisikke' } : { ifKey: 'if', ifNotKey: 'ifnot' };
}

export const EMAIL_EVENT_IDS: EmailEvent[] = [
  'request_created',
  'request_approved',
  'request_declined',
  'request_available',
  'regret_created',
  'regret_approved',
  'regret_declined',
];

/** The events from before regrets; only these have Norwegian templates from before <cover>. */
type BaseEvent = 'request_created' | 'request_approved' | 'request_declined' | 'request_available';
type RegretEvent = Exclude<EmailEvent, BaseEvent>;

const EVENT_TEXTS: Record<EmailEvent, { label: Texts; recipient: Texts }> = {
  request_created: {
    label: { en: 'New wish', no: 'Nytt ønske', sv: 'Nytt önskemål', da: 'Nyt ønske', fi: 'Uusi toive' },
    recipient: {
      en: 'Sent to the administrator',
      no: 'Sendes til administrator',
      sv: 'Skickas till administratören',
      da: 'Sendes til administratoren',
      fi: 'Lähetetään ylläpitäjälle',
    },
  },
  request_approved: {
    label: { en: 'Wish approved', no: 'Ønske godkjent', sv: 'Önskemål godkänt', da: 'Ønske godkendt', fi: 'Toive hyväksytty' },
    recipient: {
      en: 'Sent to the person who made the wish',
      no: 'Sendes til den som ønsket',
      sv: 'Skickas till den som önskade',
      da: 'Sendes til den, der ønskede',
      fi: 'Lähetetään toiveen tekijälle',
    },
  },
  request_declined: {
    label: { en: 'Wish declined', no: 'Ønske avslått', sv: 'Önskemål avslaget', da: 'Ønske afvist', fi: 'Toive hylätty' },
    recipient: {
      en: 'Sent to the person who made the wish',
      no: 'Sendes til den som ønsket',
      sv: 'Skickas till den som önskade',
      da: 'Sendes til den, der ønskede',
      fi: 'Lähetetään toiveen tekijälle',
    },
  },
  request_available: {
    label: { en: 'Wish available', no: 'Ønske tilgjengelig', sv: 'Önskemål tillgängligt', da: 'Ønske tilgængeligt', fi: 'Toive saatavilla' },
    recipient: {
      en: 'Sent to the person who made the wish',
      no: 'Sendes til den som ønsket',
      sv: 'Skickas till den som önskade',
      da: 'Sendes til den, der ønskede',
      fi: 'Lähetetään toiveen tekijälle',
    },
  },
  regret_created: {
    label: { en: 'Regret sent', no: 'Angring sendt', sv: 'Ånger skickad', da: 'Fortrydelse sendt', fi: 'Poistopyyntö lähetetty' },
    recipient: { en: 'Sent to the administrator', no: 'Sendes til administrator', sv: 'Skickas till administratören', da: 'Sendes til administratoren', fi: 'Lähetetään ylläpitäjälle' },
  },
  regret_approved: {
    label: { en: 'Regret approved', no: 'Angring godkjent', sv: 'Ånger godkänd', da: 'Fortrydelse godkendt', fi: 'Poistopyyntö hyväksytty' },
    recipient: { en: 'Sent to the person who made the wish', no: 'Sendes til den som ønsket', sv: 'Skickas till den som önskade', da: 'Sendes til den, der ønskede', fi: 'Lähetetään toiveen tekijälle' },
  },
  regret_declined: {
    label: { en: 'Regret declined', no: 'Angring avslått', sv: 'Ånger avslagen', da: 'Fortrydelse afvist', fi: 'Poistopyyntö hylätty' },
    recipient: { en: 'Sent to the person who made the wish', no: 'Sendes til den som ønsket', sv: 'Skickas till den som önskade', da: 'Sendes til den, der ønskede', fi: 'Lähetetään toiveen tekijälle' },
  },
};

export function emailEventLabel(event: EmailEvent, lang: LanguageCode): string {
  return EVENT_TEXTS[event].label[lang];
}

export function emailEventRecipient(event: EmailEvent, lang: LanguageCode): string {
  return EVENT_TEXTS[event].recipient[lang];
}

// --- Words used in macro values ------------------------------------------------

export interface EmailWords {
  movie: string;
  series: string;
  standard: string;
  unlimited: string;
  /** Remaining quota, with {left}, {limit} and {period}. */
  quota: string;
  periods: Record<QuotaPeriod, string>;
  episode: string;
  episodes: string;
  status: Record<MediaRequest['status'], string>;
  /** Quote marks around titles. */
  quote: [string, string];
}

export const EMAIL_WORDS: Record<LanguageCode, EmailWords> = {
  en: {
    movie: 'movie',
    series: 'series',
    standard: 'Standard',
    unlimited: 'unlimited',
    quota: '{left} of {limit} {period}',
    periods: { day: 'per day', week: 'per week', month: 'per month', year: 'per year' },
    episode: 'episode',
    episodes: 'episodes',
    status: {
      pending: 'Awaiting approval',
      approved: 'Approved',
      downloading: 'Downloading',
      available: 'Available',
      declined: 'Declined',
      failed: 'Failed',
      removed: 'Removed',
    },
    quote: ['“', '”'],
  },
  no: {
    movie: 'film',
    series: 'serie',
    standard: 'Standard',
    unlimited: 'ubegrenset',
    quota: '{left} av {limit} {period}',
    periods: { day: 'per dag', week: 'per uke', month: 'per måned', year: 'per år' },
    episode: 'episode',
    episodes: 'episoder',
    status: {
      pending: 'Venter på godkjenning',
      approved: 'Godkjent',
      downloading: 'Lastes ned',
      available: 'Tilgjengelig',
      declined: 'Avslått',
      failed: 'Feilet',
      removed: 'Slettet',
    },
    quote: ['«', '»'],
  },
  sv: {
    movie: 'film',
    series: 'serie',
    standard: 'Standard',
    unlimited: 'obegränsat',
    quota: '{left} av {limit} {period}',
    periods: { day: 'per dag', week: 'per vecka', month: 'per månad', year: 'per år' },
    episode: 'avsnitt',
    episodes: 'avsnitt',
    status: {
      pending: 'Väntar på godkännande',
      approved: 'Godkänt',
      downloading: 'Laddas ner',
      available: 'Tillgängligt',
      declined: 'Avslaget',
      failed: 'Misslyckades',
      removed: 'Borttaget',
    },
    quote: ['”', '”'],
  },
  da: {
    movie: 'film',
    series: 'serie',
    standard: 'Standard',
    unlimited: 'ubegrænset',
    quota: '{left} af {limit} {period}',
    periods: { day: 'pr. dag', week: 'pr. uge', month: 'pr. måned', year: 'pr. år' },
    episode: 'afsnit',
    episodes: 'afsnit',
    status: {
      pending: 'Afventer godkendelse',
      approved: 'Godkendt',
      downloading: 'Downloades',
      available: 'Tilgængelig',
      declined: 'Afvist',
      failed: 'Mislykkedes',
      removed: 'Slettet',
    },
    quote: ['»', '«'],
  },
  fi: {
    movie: 'elokuva',
    series: 'sarja',
    standard: 'Vakio',
    unlimited: 'rajoittamaton',
    quota: '{left}/{limit} {period}',
    periods: { day: 'päivässä', week: 'viikossa', month: 'kuukaudessa', year: 'vuodessa' },
    episode: 'jakso',
    episodes: 'jaksoa',
    status: {
      pending: 'Odottaa hyväksyntää',
      approved: 'Hyväksytty',
      downloading: 'Ladataan',
      available: 'Saatavilla',
      declined: 'Hylätty',
      failed: 'Epäonnistui',
      removed: 'Poistettu',
    },
    quote: ['”', '”'],
  },
};

const LOCALES: Record<LanguageCode, string> = { no: 'nb-NO', sv: 'sv-SE', da: 'da-DK', fi: 'fi-FI', en: 'en-GB' };

export function quotaPhrase(lang: LanguageCode, left: number, limit: number, period: QuotaPeriod): string {
  const w = EMAIL_WORDS[lang];
  return w.quota.replace('{left}', String(left)).replace('{limit}', String(limit)).replace('{period}', w.periods[period]);
}

export function quoted(lang: LanguageCode, text: string): string {
  const [open, close] = EMAIL_WORDS[lang].quote;
  return `${open}${text}${close}`;
}

export function episodeCount(lang: LanguageCode, n: number): string {
  const w = EMAIL_WORDS[lang];
  return `${n} ${n === 1 ? w.episode : w.episodes}`;
}

export function formatEmailDateTime(lang: LanguageCode, iso: string | null | undefined, hour12 = false): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: 'long', timeStyle: 'short', hour12 }).format(new Date(iso));
}

export function formatEmailDate(lang: LanguageCode, iso: string | null | undefined): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: 'long' }).format(new Date(iso));
}

// --- Default templates ---------------------------------------------------------------

const lines = (...l: string[]) => l.join('\n');

/** Templates for regretted wishes (added after <cover>, so they have no older versions). */
const REGRET_TEMPLATES: Record<LanguageCode, Record<RegretEvent, Omit<EmailTemplate, 'enabled'>>> = {
  no: {
    regret_created: {
      subject: 'Angring: <brukernavn> vil fjerne <tittel>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei!',
        '',
        '<brukernavn> angrer på ønsket om <type> «<tittel>» (<år>) og ber om at det slettes fra <servernavn>.',
        '<hvis:sesonger>Sesonger: <sesonger>',
        '</hvis><hvis:årsak>Årsak: <årsak>',
        '</hvis>',
        'Velg om det skal slettes eller beholdes her: <lenke>',
        '',
        'Hilsen <appnavn>',
      ),
    },
    regret_approved: {
      subject: 'Angringen din er godkjent: <tittel>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <brukernavn>!',
        '',
        'Administrator har godkjent angringen din for <type> «<tittel>» (<år>). Den fjernes fra <servernavn>, med mindre andre også har ønsket den.',
        '<hvis:svar>Svar fra administrator: <svar>',
        '</hvis>',
        'Hilsen <appnavn>',
      ),
    },
    regret_declined: {
      subject: '<tittel> blir værende på <servernavn>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <brukernavn>!',
        '',
        'Du ba om å få fjernet <type> «<tittel>» (<år>), men administrator har valgt å beholde den på <servernavn>.',
        '<hvis:svar>Svar fra administrator: <svar>',
        '</hvis>',
        'Hilsen <appnavn>',
      ),
    },
  },
  en: {
    regret_created: {
      subject: 'Regret: <username> wants <title> removed',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi!',
        '',
        '<username> regrets the wish for the <type> “<title>” (<year>) and asks for it to be deleted from <server_name>.',
        '<if:seasons>Seasons: <seasons>',
        '</if><if:reason>Reason: <reason>',
        '</if>',
        'Choose to delete or keep it here: <link>',
        '',
        'Regards, <app_name>',
      ),
    },
    regret_approved: {
      subject: 'Your regret was approved: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi <username>!',
        '',
        'The administrator approved your regret for the <type> “<title>” (<year>). It is removed from <server_name>, unless others wished for it too.',
        '<if:answer>Answer from the administrator: <answer>',
        '</if>',
        'Regards, <app_name>',
      ),
    },
    regret_declined: {
      subject: '<title> stays on <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi <username>!',
        '',
        'You asked for the <type> “<title>” (<year>) to be removed, but the administrator has decided to keep it on <server_name>.',
        '<if:answer>Answer from the administrator: <answer>',
        '</if>',
        'Regards, <app_name>',
      ),
    },
  },
  sv: {
    regret_created: {
      subject: 'Ånger: <username> vill ta bort <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej!',
        '',
        '<username> ångrar önskemålet om <type> ”<title>” (<year>) och ber att det tas bort från <server_name>.',
        '<if:seasons>Säsonger: <seasons>',
        '</if><if:reason>Orsak: <reason>',
        '</if>',
        'Välj att ta bort eller behålla det här: <link>',
        '',
        'Hälsningar <app_name>',
      ),
    },
    regret_approved: {
      subject: 'Din ånger är godkänd: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Administratören har godkänt din ånger för <type> ”<title>” (<year>). Den tas bort från <server_name>, om inte andra också har önskat den.',
        '<if:answer>Svar från administratören: <answer>',
        '</if>',
        'Hälsningar <app_name>',
      ),
    },
    regret_declined: {
      subject: '<title> blir kvar på <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Du bad om att få <type> ”<title>” (<year>) borttagen, men administratören har valt att behålla den på <server_name>.',
        '<if:answer>Svar från administratören: <answer>',
        '</if>',
        'Hälsningar <app_name>',
      ),
    },
  },
  da: {
    regret_created: {
      subject: 'Fortrydelse: <username> vil have <title> fjernet',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej!',
        '',
        '<username> fortryder ønsket om <type> »<title>« (<year>) og beder om, at det slettes fra <server_name>.',
        '<if:seasons>Sæsoner: <seasons>',
        '</if><if:reason>Årsag: <reason>',
        '</if>',
        'Vælg at slette eller beholde det her: <link>',
        '',
        'Hilsen <app_name>',
      ),
    },
    regret_approved: {
      subject: 'Din fortrydelse er godkendt: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Administratoren har godkendt din fortrydelse for <type> »<title>« (<year>). Den fjernes fra <server_name>, medmindre andre også har ønsket den.',
        '<if:answer>Svar fra administratoren: <answer>',
        '</if>',
        'Hilsen <app_name>',
      ),
    },
    regret_declined: {
      subject: '<title> bliver på <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Du bad om at få <type> »<title>« (<year>) fjernet, men administratoren har valgt at beholde den på <server_name>.',
        '<if:answer>Svar fra administratoren: <answer>',
        '</if>',
        'Hilsen <app_name>',
      ),
    },
  },
  fi: {
    regret_created: {
      subject: 'Poistopyyntö: <username> haluaa poistaa nimikkeen <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei!',
        '',
        '<username> haluaa perua toiveensa (<type> ”<title>”, <year>) ja pyytää sen poistamista palvelimelta <server_name>.',
        '<if:seasons>Kaudet: <seasons>',
        '</if><if:reason>Syy: <reason>',
        '</if>',
        'Valitse poistetaanko vai säilytetäänkö se: <link>',
        '',
        'Terveisin <app_name>',
      ),
    },
    regret_approved: {
      subject: 'Poistopyyntösi hyväksyttiin: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <username>!',
        '',
        'Ylläpitäjä hyväksyi poistopyyntösi (<type> ”<title>”, <year>). Se poistetaan palvelimelta <server_name>, ellei joku muu ole myös toivonut sitä.',
        '<if:answer>Ylläpitäjän vastaus: <answer>',
        '</if>',
        'Terveisin <app_name>',
      ),
    },
    regret_declined: {
      subject: '<title> jää palvelimelle <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <username>!',
        '',
        'Pyysit poistamaan nimikkeen (<type> ”<title>”, <year>), mutta ylläpitäjä päätti säilyttää sen palvelimella <server_name>.',
        '<if:answer>Ylläpitäjän vastaus: <answer>',
        '</if>',
        'Terveisin <app_name>',
      ),
    },
  },
};

/** Norwegian defaults from before <cover> existed; still recognised as "untouched" so they can be upgraded. */
const LEGACY_NO_TEMPLATES: Record<BaseEvent, Omit<EmailTemplate, 'enabled'>> = {
  request_created: {
    subject: 'Nytt ønske: <tittel> (<type>)',
    body: lines(
      '<logo>',
      'Hei!',
      '',
      '<brukernavn> har ønsket <type> «<tittel>» (<år>) i <kvalitet>.',
      '<hvis:sesonger>Sesonger: <sesonger>',
      '</hvis>',
      '<beskrivelse>',
      '',
      'Det er nå <ventende_ønsker> ønske(r) som venter på godkjenning.',
      'Godkjenn eller avslå her: <lenke>'
    ),
  },
  request_approved: {
    subject: 'Ønsket ditt er godkjent: <tittel>',
    body: lines(
      '<logo>',
      'Hei <brukernavn>!',
      '',
      'Ønsket ditt om <type> «<tittel>» (<år>) er godkjent og lastes ned til <servernavn>.',
      '<hvis:sesonger>Sesonger: <sesonger>',
      '</hvis>',
      'Du får en ny e-post når den er klar til å se.',
      '',
      'Hilsen <appnavn>'
    ),
  },
  request_declined: {
    subject: 'Ønsket ditt ble avslått: <tittel>',
    body: lines(
      '<logo>',
      'Hei <brukernavn>!',
      '',
      'Ønsket ditt om <type> «<tittel>» (<år>) ble dessverre avslått.',
      'Ønsket teller ikke på kvoten din. Du har <kvote_igjen> ønsker igjen.',
      '',
      'Hilsen <appnavn>'
    ),
  },
  request_available: {
    subject: '<tittel> er klar på <servernavn>',
    body: lines(
      '<logo>',
      'Hei <brukernavn>!',
      '',
      '«<tittel>» er nå tilgjengelig på <servernavn>.',
      '<hvis:tilgjengelige_episoder>Tilgjengelig nå: <tilgjengelige_episoder>',
      '</hvis><hvis:neste_episode>Neste episode, <neste_episode>, kommer <tid_for_neste_episode>.',
      '</hvis>',
      'God fornøyelse!',
      '',
      'Hilsen <appnavn>'
    ),
  },
};

/** Puts <cover> on the line after <logo>, or first when there is no logo. Leaves templates that have it alone. */
export function withCover(body: string): string {
  if (/<cover>/i.test(body)) return body;
  const logo = /<logo>[ \t]*\n?/i.exec(body);
  if (logo) {
    const end = logo.index + logo[0].length;
    const sep = logo[0].endsWith('\n') ? '' : '\n';
    return `${body.slice(0, end)}${sep}<cover>\n${body.slice(end)}`;
  }
  return `<cover>\n${body}`;
}

const NO_TEMPLATES: Record<EmailEvent, Omit<EmailTemplate, 'enabled'>> = {
  ...(Object.fromEntries(
    (Object.keys(LEGACY_NO_TEMPLATES) as BaseEvent[]).map((ev) => [
      ev,
      { subject: LEGACY_NO_TEMPLATES[ev].subject, body: withCover(LEGACY_NO_TEMPLATES[ev].body) },
    ])
  ) as Record<BaseEvent, Omit<EmailTemplate, 'enabled'>>),
  ...REGRET_TEMPLATES.no,
};

const TEMPLATES: Record<LanguageCode, Record<EmailEvent, Omit<EmailTemplate, 'enabled'>>> = {
  no: NO_TEMPLATES,
  en: {
    ...REGRET_TEMPLATES.en,
    request_created: {
      subject: 'New wish: <title> (<type>)',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi!',
        '',
        '<username> has wished for the <type> “<title>” (<year>) in <quality>.',
        '<if:seasons>Seasons: <seasons>',
        '</if>',
        '<overview>',
        '',
        'There are now <pending_requests> wish(es) waiting for approval.',
        'Approve or decline here: <link>'
      ),
    },
    request_approved: {
      subject: 'Your wish has been approved: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi <username>!',
        '',
        'Your wish for the <type> “<title>” (<year>) has been approved and is being downloaded to <server_name>.',
        '<if:seasons>Seasons: <seasons>',
        '</if>',
        'You will get another e-mail when it is ready to watch.',
        '',
        'Regards, <app_name>'
      ),
    },
    request_declined: {
      subject: 'Your wish was declined: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi <username>!',
        '',
        'Unfortunately, your wish for the <type> “<title>” (<year>) was declined.',
        'It does not count towards your quota. You have <quota_left> wishes left.',
        '',
        'Regards, <app_name>'
      ),
    },
    request_available: {
      subject: '<title> is ready on <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hi <username>!',
        '',
        '“<title>” is now available on <server_name>.',
        '<if:available_episodes>Available now: <available_episodes>',
        '</if><if:next_episode>The next episode, <next_episode>, airs <next_episode_time>.',
        '</if>',
        'Enjoy!',
        '',
        'Regards, <app_name>'
      ),
    },
  },
  sv: {
    ...REGRET_TEMPLATES.sv,
    request_created: {
      subject: 'Nytt önskemål: <title> (<type>)',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej!',
        '',
        '<username> har önskat <type> ”<title>” (<year>) i <quality>.',
        '<if:seasons>Säsonger: <seasons>',
        '</if>',
        '<overview>',
        '',
        'Nu väntar <pending_requests> önskemål på godkännande.',
        'Godkänn eller avslå här: <link>'
      ),
    },
    request_approved: {
      subject: 'Ditt önskemål är godkänt: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Ditt önskemål om <type> ”<title>” (<year>) är godkänt och laddas ner till <server_name>.',
        '<if:seasons>Säsonger: <seasons>',
        '</if>',
        'Du får ett nytt mejl när det är klart att titta på.',
        '',
        'Hälsningar <app_name>'
      ),
    },
    request_declined: {
      subject: 'Ditt önskemål avslogs: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Ditt önskemål om <type> ”<title>” (<year>) avslogs tyvärr.',
        'Det räknas inte mot din kvot. Du har <quota_left> önskemål kvar.',
        '',
        'Hälsningar <app_name>'
      ),
    },
    request_available: {
      subject: '<title> är klar på <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        '”<title>” finns nu på <server_name>.',
        '<if:available_episodes>Tillgängligt nu: <available_episodes>',
        '</if><if:next_episode>Nästa avsnitt, <next_episode>, kommer <next_episode_time>.',
        '</if>',
        'Mycket nöje!',
        '',
        'Hälsningar <app_name>'
      ),
    },
  },
  da: {
    ...REGRET_TEMPLATES.da,
    request_created: {
      subject: 'Nyt ønske: <title> (<type>)',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej!',
        '',
        '<username> har ønsket <type> »<title>« (<year>) i <quality>.',
        '<if:seasons>Sæsoner: <seasons>',
        '</if>',
        '<overview>',
        '',
        'Der er nu <pending_requests> ønske(r), der venter på godkendelse.',
        'Godkend eller afvis her: <link>'
      ),
    },
    request_approved: {
      subject: 'Dit ønske er godkendt: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Dit ønske om <type> »<title>« (<year>) er godkendt og downloades til <server_name>.',
        '<if:seasons>Sæsoner: <seasons>',
        '</if>',
        'Du får en ny e-mail, når den er klar til at se.',
        '',
        'Hilsen <app_name>'
      ),
    },
    request_declined: {
      subject: 'Dit ønske blev afvist: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        'Dit ønske om <type> »<title>« (<year>) blev desværre afvist.',
        'Ønsket tæller ikke med i din kvote. Du har <quota_left> ønsker tilbage.',
        '',
        'Hilsen <app_name>'
      ),
    },
    request_available: {
      subject: '<title> er klar på <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hej <username>!',
        '',
        '»<title>« er nu tilgængelig på <server_name>.',
        '<if:available_episodes>Tilgængelig nu: <available_episodes>',
        '</if><if:next_episode>Næste afsnit, <next_episode>, kommer <next_episode_time>.',
        '</if>',
        'God fornøjelse!',
        '',
        'Hilsen <app_name>'
      ),
    },
  },
  fi: {
    ...REGRET_TEMPLATES.fi,
    request_created: {
      subject: 'Uusi toive: <title> (<type>)',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei!',
        '',
        '<username> toivoi nimikettä ”<title>” (<year>, <type>) laadulla <quality>.',
        '<if:seasons>Kaudet: <seasons>',
        '</if>',
        '<overview>',
        '',
        'Hyväksyntää odottaa nyt <pending_requests> toive(tta).',
        'Hyväksy tai hylkää täällä: <link>'
      ),
    },
    request_approved: {
      subject: 'Toiveesi on hyväksytty: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <username>!',
        '',
        'Toiveesi ”<title>” (<year>) on hyväksytty, ja se ladataan palvelimelle <server_name>.',
        '<if:seasons>Kaudet: <seasons>',
        '</if>',
        'Saat uuden sähköpostin, kun se on valmis katsottavaksi.',
        '',
        'Terveisin <app_name>'
      ),
    },
    request_declined: {
      subject: 'Toiveesi hylättiin: <title>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <username>!',
        '',
        'Valitettavasti toiveesi ”<title>” (<year>) hylättiin.',
        'Se ei kuluta kiintiötäsi. Sinulla on jäljellä <quota_left> toivetta.',
        '',
        'Terveisin <app_name>'
      ),
    },
    request_available: {
      subject: '<title> on valmis palvelimella <server_name>',
      body: lines(
        '<logo>',
        '<cover>',
        'Hei <username>!',
        '',
        '”<title>” on nyt saatavilla palvelimella <server_name>.',
        '<if:available_episodes>Saatavilla nyt: <available_episodes>',
        '</if><if:next_episode>Seuraava jakso, <next_episode>, julkaistaan <next_episode_time>.',
        '</if>',
        'Hyvää katseluhetkeä!',
        '',
        'Terveisin <app_name>'
      ),
    },
  },
};

/** The default templates in a language, all switched on. */
const REASON_LABEL: Texts = { en: 'Reason', no: 'Årsak', sv: 'Orsak', da: 'Årsag', fi: 'Syy' };

/** Puts the decline reason (when there is one) on the line before the quota line. */
function withReason(body: string, lang: LanguageCode): string {
  if (/<(reason|årsak)>/i.test(body)) return body;
  const block = lang === 'no' ? `<hvis:årsak>${REASON_LABEL.no}: <årsak>\n</hvis>` : `<if:reason>${REASON_LABEL[lang]}: <reason>\n</if>`;
  const lines = body.split('\n');
  const quota = lines.findIndex((l) => /<(quota_left|kvote_igjen)>/.test(l));
  if (quota < 0) return `${body}\n${block}`;
  // The closing tag starts the quota line, so no empty line is left when there is no reason.
  const [open, close] = block.split('\n');
  lines.splice(quota, 1, open, `${close}${lines[quota]}`);
  return lines.join('\n');
}

/** The "Wish declined" templates as they were before the reason line, so they still count as defaults. */
const DECLINED_WITHOUT_REASON = Object.values(TEMPLATES).map((t) => ({ ...t.request_declined }));
for (const lang of Object.keys(TEMPLATES) as LanguageCode[]) {
  const t = TEMPLATES[lang].request_declined;
  TEMPLATES[lang].request_declined = { ...t, body: withReason(t.body, lang) };
}

export function defaultEmailTemplates(lang: LanguageCode): Record<EmailEvent, EmailTemplate> {
  return Object.fromEntries(EMAIL_EVENT_IDS.map((ev) => [ev, { enabled: true, ...TEMPLATES[lang][ev] }])) as Record<
    EmailEvent,
    EmailTemplate
  >;
}

const normalize = (s: string) => s.replace(/\r\n/g, '\n').trim();

/** True when the template is an unchanged default (in any language, or the Norwegian one from before <cover>). */
export function isDefaultTemplate(event: EmailEvent, template: Pick<EmailTemplate, 'subject' | 'body'>): boolean {
  const candidates = [
    ...(event in LEGACY_NO_TEMPLATES ? [LEGACY_NO_TEMPLATES[event as BaseEvent]] : []),
    ...Object.values(TEMPLATES).map((t) => t[event]),
    ...(event === 'request_declined' ? DECLINED_WITHOUT_REASON : []),
  ];
  return candidates.some((c) => normalize(c.subject) === normalize(template.subject) && normalize(c.body) === normalize(template.body));
}

// --- Example values for the preview in the admin panel ----------------------------------

const SAMPLE_OVERVIEW: Texts = {
  en: 'A widowed father gets help from two friends to raise his three daughters in San Francisco.',
  no: 'En enkefar får hjelp av to venner til å oppdra de tre døtrene sine i San Francisco.',
  sv: 'En änkling får hjälp av två vänner att uppfostra sina tre döttrar i San Francisco.',
  da: 'En enkemand får hjælp af to venner til at opdrage sine tre døtre i San Francisco.',
  fi: 'Leskeksi jäänyt isä saa kahdelta ystävältään apua kolmen tyttärensä kasvattamiseen San Franciscossa.',
};

const SAMPLE_REASON: Texts = {
  en: 'It is already on the server in another version.',
  no: 'Den finnes allerede på serveren i en annen versjon.',
  sv: 'Den finns redan på servern i en annan version.',
  da: 'Den findes allerede på serveren i en anden version.',
  fi: 'Se on jo palvelimella toisena versiona.',
};

const SAMPLE_ANSWER: Texts = {
  en: 'No problem, it has been removed.',
  no: 'Helt i orden, den er fjernet.',
  sv: 'Inga problem, den är borttagen.',
  da: 'Helt i orden, den er fjernet.',
  fi: 'Ei hätää, se on poistettu.',
};

const SAMPLE_GENRES: Texts = {
  en: 'Comedy, Family',
  no: 'Komedie, Familie',
  sv: 'Komedi, Familj',
  da: 'Komedie, Familie',
  fi: 'Komedia, Perhe',
};

/** Example values for the preview, keyed by English macro name. */
export function sampleMacroValues(lang: LanguageCode, hour12 = false): Record<string, string> {
  const w = EMAIL_WORDS[lang];
  return {
    logo: LOGO_TOKEN,
    cover: COVER_TOKEN,
    username: 'astrid_plex',
    email: 'astrid@example.com',
    title: lang === 'no' ? 'Under samme tak' : 'Full House',
    original_title: 'Full House',
    type: w.series,
    year: '1987',
    release_date: formatEmailDate(lang, '1987-09-22T12:00:00Z'),
    genres: SAMPLE_GENRES[lang],
    overview: SAMPLE_OVERVIEW[lang],
    seasons: '1, 2',
    reason: SAMPLE_REASON[lang],
    answer: SAMPLE_ANSWER[lang],
    quality: w.standard,
    status: w.status.available,
    requested_date: formatEmailDateTime(lang, '2026-11-30T18:12:00', hour12),
    approved_date: formatEmailDateTime(lang, '2026-11-30T18:40:00', hour12),
    available_date: formatEmailDateTime(lang, '2026-11-30T21:45:00', hour12),
    available_episodes: `S01E01–S01E03 (${episodeCount(lang, 3)})`,
    next_episode: `S01E04 ${quoted(lang, 'Dates')}`,
    next_episode_title: 'Dates',
    next_episode_time: formatEmailDateTime(lang, '2026-12-04T21:00:00', hour12),
    quota_left: quotaPhrase(lang, 2, 3, 'month'),
    pending_requests: '2',
    server_name: 'Plex',
    app_name: 'Guiderr',
    link: 'https://media.example.com',
    tmdb_link: 'https://www.themoviedb.org/tv/4313',
    poster_url: 'https://image.tmdb.org/t/p/w342/example.jpg',
  };
}

// --- Rendering -------------------------------------------------------------------------

/** Every accepted macro name (English and Norwegian, lower case) → English name. */
const MACRO_ALIASES = new Map<string, string>(
  EMAIL_MACROS.flatMap((m) => [
    [m.name, m.name],
    [m.no.toLowerCase(), m.name],
  ])
);

export function renderTemplate(template: string, values: Record<string, string | undefined>): string {
  const lookup = (name: string) => {
    const key = name.toLowerCase();
    return (values[MACRO_ALIASES.get(key) ?? key] ?? '').trim();
  };
  let out = template
    .replace(/<(hvis|if):([\p{L}\p{N}_]+)>([\s\S]*?)<\/\1>/giu, (_m, _kw: string, name: string, inner: string) => (lookup(name) ? inner : ''))
    .replace(/<(hvisikke|ifnot):([\p{L}\p{N}_]+)>([\s\S]*?)<\/\1>/giu, (_m, _kw: string, name: string, inner: string) =>
      lookup(name) ? '' : inner
    );
  out = out.replace(/<([\p{L}\p{N}_]+)>/gu, (match, name: string) => {
    const key = name.toLowerCase();
    return MACRO_ALIASES.has(key) || key in values ? lookup(key) : match;
  });
  // Tidy up blank lines left by empty macros/blocks.
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export interface EmailImages {
  /** Source for <logo>: "cid:…" for an attached image when sending, a data URL in the preview. */
  logo?: string;
  /** Source for <cover>, the same way. */
  cover?: string;
}

const IMAGE_STYLES = {
  logo: 'display:block;max-width:240px;max-height:90px;border:0;margin:0 0 16px',
  cover: 'display:block;width:154px;max-width:45%;height:auto;border:0;border-radius:6px;margin:0 0 16px',
};

/** Plain text → simple HTML e-mail (escaped, line breaks kept, links clickable, images for <logo> and <cover>). */
export function textToHtml(text: string, images: EmailImages = {}): string {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let html = escaped.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  for (const [token, src, style] of [
    [LOGO_TOKEN, images.logo, IMAGE_STYLES.logo],
    [COVER_TOKEN, images.cover, IMAGE_STYLES.cover],
  ] as const) {
    const img = src ? `<img src="${src.replace(/"/g, '&quot;')}" alt="" style="${style}">` : '';
    // An image on its own line should not leave an extra line break after it.
    html = html.split(`${token}\n`).join(token).split(token).join(img);
  }
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a">${html.replace(/\n/g, '<br>')}</div>`;
}

/** The plain-text part of an e-mail: <logo> and <cover> have no text form. */
export function textWithoutImages(text: string): string {
  return text
    .split(LOGO_TOKEN)
    .join('')
    .split(COVER_TOKEN)
    .join('')
    .replace(/^\s*\n/, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
