import type { EmailEvent, EmailTemplate } from '../types';

/**
 * E-mail templates use macros written as <name>, e.g. <brukernavn>.
 * Conditional blocks:
 *   <hvis:neste_episode>…</hvis>          kept only when the macro has a value
 *   <hvisikke:neste_episode>…</hvisikke>  kept only when the macro is empty
 * Unknown <tags> are left untouched.
 */

export interface MacroInfo {
  name: string;
  description: string;
}

/** What <logo> renders to before the HTML step turns it into an image (and the text part drops it). */
export const LOGO_TOKEN = '[[logo]]';

export const EMAIL_MACROS: MacroInfo[] = [
  { name: 'logo', description: 'E-postlogoen som bilde (fra Logo & Fargepalett). Vises bare i HTML-delen' },
  { name: 'brukernavn', description: 'Plex-brukernavnet til den som ønsket' },
  { name: 'epost', description: 'E-postadressen til den som ønsket' },
  { name: 'tittel', description: 'Tittel på valgt systemspråk' },
  { name: 'originaltittel', description: 'Originaltittel' },
  { name: 'type', description: 'film eller serie' },
  { name: 'år', description: 'Utgivelsesår' },
  { name: 'utgivelsesdato', description: 'Utgivelsesdato (film) eller premieredato (serie)' },
  { name: 'sjangre', description: 'Sjangre' },
  { name: 'beskrivelse', description: 'Handling / beskrivelse' },
  { name: 'sesonger', description: 'Ønskede sesonger, f.eks. «1, 2»' },
  { name: 'kvalitet', description: 'Standard eller 4K' },
  { name: 'status', description: 'Status på ønsket' },
  { name: 'ønsket_dato', description: 'Når ønsket ble sendt' },
  { name: 'godkjent_dato', description: 'Når ønsket ble godkjent' },
  { name: 'tilgjengelig_dato', description: 'Når tittelen ble tilgjengelig' },
  { name: 'tilgjengelige_episoder', description: 'Episoder som er på serveren, f.eks. «S01E01–S01E03 (3 episoder)»' },
  { name: 'neste_episode', description: 'Neste episode som ikke er sendt ennå, f.eks. «S01E04 «Tittel»». Tom når alle er ute' },
  { name: 'neste_episode_tittel', description: 'Tittel på neste episode' },
  { name: 'tid_for_neste_episode', description: 'Dato og klokkeslett for neste episode' },
  { name: 'kvote_igjen', description: 'Hvor mange ønsker brukeren har igjen i perioden' },
  { name: 'ventende_ønsker', description: 'Antall ønsker som venter på godkjenning' },
  { name: 'servernavn', description: 'Navnet på Plex-serveren' },
  { name: 'appnavn', description: 'Navnet på portalen' },
  { name: 'lenke', description: 'Lenke til portalen' },
  { name: 'tmdb_lenke', description: 'Lenke til tittelen på TMDB' },
  { name: 'plakat_url', description: 'Adresse til plakatbildet' },
];

export const EMAIL_EVENTS: Array<{ id: EmailEvent; label: string; recipient: string }> = [
  { id: 'request_created', label: 'Nytt ønske', recipient: 'Sendes til administrator' },
  { id: 'request_approved', label: 'Ønske godkjent', recipient: 'Sendes til den som ønsket' },
  { id: 'request_declined', label: 'Ønske avslått', recipient: 'Sendes til den som ønsket' },
  { id: 'request_available', label: 'Ønske tilgjengelig', recipient: 'Sendes til den som ønsket' },
];

export const DEFAULT_EMAIL_TEMPLATES: Record<EmailEvent, EmailTemplate> = {
  request_created: {
    enabled: true,
    subject: 'Nytt ønske: <tittel> (<type>)',
    body: [
      '<logo>',
      'Hei!',
      '',
      '<brukernavn> har ønsket <type> «<tittel>» (<år>) i <kvalitet>.',
      '<hvis:sesonger>Sesonger: <sesonger>',
      '</hvis>',
      '<beskrivelse>',
      '',
      'Det er nå <ventende_ønsker> ønske(r) som venter på godkjenning.',
      'Godkjenn eller avslå her: <lenke>',
    ].join('\n'),
  },
  request_approved: {
    enabled: true,
    subject: 'Ønsket ditt er godkjent: <tittel>',
    body: [
      '<logo>',
      'Hei <brukernavn>!',
      '',
      'Ønsket ditt om <type> «<tittel>» (<år>) er godkjent og lastes ned til <servernavn>.',
      '<hvis:sesonger>Sesonger: <sesonger>',
      '</hvis>',
      'Du får en ny e-post når den er klar til å se.',
      '',
      'Hilsen <appnavn>',
    ].join('\n'),
  },
  request_declined: {
    enabled: true,
    subject: 'Ønsket ditt ble avslått: <tittel>',
    body: [
      '<logo>',
      'Hei <brukernavn>!',
      '',
      'Ønsket ditt om <type> «<tittel>» (<år>) ble dessverre avslått.',
      'Ønsket teller ikke på kvoten din. Du har <kvote_igjen> ønsker igjen.',
      '',
      'Hilsen <appnavn>',
    ].join('\n'),
  },
  request_available: {
    enabled: true,
    subject: '<tittel> er klar på <servernavn>',
    body: [
      '<logo>',
      'Hei <brukernavn>!',
      '',
      '«<tittel>» er nå tilgjengelig på <servernavn>.',
      '<hvis:tilgjengelige_episoder>Tilgjengelig nå: <tilgjengelige_episoder>',
      '</hvis><hvis:neste_episode>Neste episode, <neste_episode>, kommer <tid_for_neste_episode>.',
      '</hvis>',
      'God fornøyelse!',
      '',
      'Hilsen <appnavn>',
    ].join('\n'),
  },
};

/** Example values for the preview in the admin panel. */
export const SAMPLE_MACRO_VALUES: Record<string, string> = {
  logo: LOGO_TOKEN,
  brukernavn: 'astrid_plex',
  epost: 'astrid@example.com',
  tittel: 'Under samme tak',
  originaltittel: 'Full House',
  type: 'serie',
  år: '1987',
  utgivelsesdato: '22. september 1987',
  sjangre: 'Komedie, Familie',
  beskrivelse: 'En enkefar får hjelp av to venner til å oppdra de tre døtrene sine i San Francisco.',
  sesonger: '1, 2',
  kvalitet: 'Standard',
  status: 'Tilgjengelig',
  ønsket_dato: '30. november 2026 kl. 18:12',
  godkjent_dato: '30. november 2026 kl. 18:40',
  tilgjengelig_dato: '30. november 2026 kl. 21:45',
  tilgjengelige_episoder: 'S01E01–S01E03 (3 episoder)',
  neste_episode: 'S01E04 «Dates»',
  neste_episode_tittel: 'Dates',
  tid_for_neste_episode: 'fredag 4. desember kl. 21:00',
  kvote_igjen: '2 av 3 per måned',
  ventende_ønsker: '2',
  servernavn: 'HjemmeKino',
  appnavn: 'MediaNexus',
  lenke: 'https://media.example.com',
  tmdb_lenke: 'https://www.themoviedb.org/tv/4313',
  plakat_url: 'https://image.tmdb.org/t/p/w342/example.jpg',
};

const MACRO_NAMES = new Set(EMAIL_MACROS.map((m) => m.name));

export function renderTemplate(template: string, values: Record<string, string | undefined>): string {
  const lookup = (name: string) => {
    const key = name.toLowerCase();
    return (values[key] ?? '').trim();
  };
  let out = template
    .replace(/<hvis:([\p{L}\p{N}_]+)>([\s\S]*?)<\/hvis>/giu, (_m, name: string, inner: string) => (lookup(name) ? inner : ''))
    .replace(/<hvisikke:([\p{L}\p{N}_]+)>([\s\S]*?)<\/hvisikke>/giu, (_m, name: string, inner: string) =>
      lookup(name) ? '' : inner
    );
  out = out.replace(/<([\p{L}\p{N}_]+)>/gu, (match, name: string) => {
    const key = name.toLowerCase();
    return MACRO_NAMES.has(key) || key in values ? lookup(key) : match;
  });
  // Tidy up blank lines left by empty macros/blocks.
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Plain text → simple HTML e-mail (escaped, line breaks kept, links clickable).
 * `logoSrc` replaces <logo>: "cid:…" for an attached image when sending, a data URL in the preview.
 */
export function textToHtml(text: string, logoSrc?: string): string {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const linked = escaped.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  const logoImg = logoSrc
    ? `<img src="${logoSrc.replace(/"/g, '&quot;')}" alt="" style="display:block;max-width:240px;max-height:90px;border:0;margin:0 0 16px">`
    : '';
  // A logo on its own line should not leave an extra line break after it.
  const withLogo = linked.split(`${LOGO_TOKEN}\n`).join(LOGO_TOKEN).split(LOGO_TOKEN).join(logoImg);
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1a1a1a">${withLogo.replace(/\n/g, '<br>')}</div>`;
}

/** The plain-text part of an e-mail: <logo> has no text form. */
export function textWithoutLogo(text: string): string {
  return text
    .split(LOGO_TOKEN)
    .join('')
    .replace(/^\s*\n/, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
