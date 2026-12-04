import type { LanguageCode } from './types';

/**
 * News shown to the admin in the "What's new" window the first time they sign in after an update.
 * Add a new entry at the top for each minor version; **text** is shown in bold.
 * The version is the one in package.json; patch releases (1.3.1, 1.3.2 …) belong to their x.y.0 entry.
 */
export interface ChangelogEntry {
  version: string;
  /** Release date, YYYY-MM-DD. */
  date: string;
  items: Record<LanguageCode, string[]>;
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.4.0',
    date: '2026-12-04',
    items: {
      no: [
        '**Importer fra Seerr:** Hent brukere og ønskene de har sendt tidligere fra Overseerr, Jellyseerr eller Seerr, så de ser hva de har ønsket seg. Importer alle eller velg enkeltbrukere under **Adminpanel → Plex-brukere**.',
      ],
      sv: [
        '**Importera från Seerr:** Hämta användare och önskemålen de har skickat tidigare från Overseerr, Jellyseerr eller Seerr, så att de ser vad de har önskat sig. Importera alla eller välj enskilda användare under **Adminpanel → Plex-användare**.',
      ],
      da: [
        '**Importér fra Seerr:** Hent brugere og de ønsker, de har sendt tidligere, fra Overseerr, Jellyseerr eller Seerr, så de kan se, hvad de har ønsket sig. Importér alle eller vælg enkelte brugere under **Adminpanel → Plex-brugere**.',
      ],
      fi: [
        '**Tuo Seerristä:** Tuo käyttäjät ja heidän aiemmat pyyntönsä Overseerristä, Jellyseerristä tai Seerristä, jotta he näkevät, mitä ovat toivoneet. Tuo kaikki tai valitse yksittäiset käyttäjät kohdassa **Hallintapaneeli → Plex-käyttäjät**.',
      ],
      en: [
        '**Import from Seerr:** Bring users and the requests they made earlier over from Overseerr, Jellyseerr or Seerr, so they can see what they have wished for. Import everyone or pick single users under **Admin → Plex Users**.',
      ],
    },
  },
  {
    version: '1.3.0',
    date: '2026-12-03',
    items: {
      no: [
        '**Nytt navn og ny logo: Guiderr.** Docker-imaget er **ghcr.io/emigrante/guiderr:latest**.',
        '**Brukerønsker:** Et eget menypunkt for admin med ønskene fra de andre brukerne. Et merke viser hvor mange som venter på deg. Under **Mine ønsker** ligger nå bare dine egne.',
        '**Topplister under Legg til ønske:** Trender nå, Mest populære, Best vurdert, På kino nå, Mest sett på kino og Går på TV nå.',
        '**Strømmetjenester og sjangre:** Filtrer på Netflix, HBO Max, Disney+, NRK TV, TV 2 Play og flere, og på 22 sjangre som action, drama, reality og anime.',
        '**Nordisk** følger språket ditt: norske, svenske og danske titler på norsk, svensk og dansk, og finske og svenske titler på finsk.',
        '**Trakt (valgfritt):** Legg inn en gratis Trakt Client ID i Adminpanelet for å få listene **Mest sett** og **Mest lastet ned**.',
        '**Installasjonsskript for Linux:** finner distribusjonen selv, installerer med Docker eller Node.js og kan sette opp Nginx, Apache eller Caddy med HTTPS. Se README.',
        'Ønsker, merker og varsler oppdateres av seg selv hvert minutt.',
      ],
      sv: [
        '**Nytt namn och ny logotyp: Guiderr.** Docker-avbilden är **ghcr.io/emigrante/guiderr:latest**.',
        '**Användarnas önskemål:** En egen menypunkt för admin med de andra användarnas önskemål. En bricka visar hur många som väntar på dig. Under **Mina önskemål** finns nu bara dina egna.',
        '**Topplistor under Lägg till önskemål:** Trendar nu, Mest populära, Bäst betyg, På bio nu, Mest sedda på bio och Går på tv nu.',
        '**Streamingtjänster och genrer:** Filtrera på Netflix, HBO Max, Disney+, SVT Play, TV4 Play med flera, och på 22 genrer som action, drama, reality och anime.',
        '**Nordiskt** följer ditt språk: norska, svenska och danska titlar på norska, svenska och danska, och finska och svenska titlar på finska.',
        '**Trakt (valfritt):** Lägg in ett gratis Trakt Client ID i Adminpanelen för att få listorna **Mest sedda** och **Mest nedladdade**.',
        '**Installationsskript för Linux:** hittar distributionen själv, installerar med Docker eller Node.js och kan ställa in Nginx, Apache eller Caddy med HTTPS. Se README.',
        'Önskemål, brickor och aviseringar uppdateras av sig själva varje minut.',
      ],
      da: [
        '**Nyt navn og nyt logo: Guiderr.** Docker-imaget er **ghcr.io/emigrante/guiderr:latest**.',
        '**Brugerønsker:** Et særskilt menupunkt for admin med de andre brugeres ønsker. Et mærke viser, hvor mange der venter på dig. Under **Mine ønsker** ligger nu kun dine egne.',
        '**Toplister under Tilføj ønske:** Trender nu, Mest populære, Bedst bedømt, I biografen nu, Mest sete i biografen og Kører på tv nu.',
        '**Streamingtjenester og genrer:** Filtrér på Netflix, HBO Max, Disney+, DRTV og flere, og på 22 genrer som action, drama, reality og anime.',
        '**Nordisk** følger dit sprog: norske, svenske og danske titler på norsk, svensk og dansk, og finske og svenske titler på finsk.',
        '**Trakt (valgfrit):** Indsæt et gratis Trakt Client ID i Adminpanelet for at få listerne **Mest sete** og **Mest downloadede**.',
        '**Installationsscript til Linux:** finder selv distributionen, installerer med Docker eller Node.js og kan sætte Nginx, Apache eller Caddy op med HTTPS. Se README.',
        'Ønsker, mærker og notifikationer opdateres af sig selv hvert minut.',
      ],
      fi: [
        '**Uusi nimi ja uusi logo: Guiderr.** Docker-levykuva on **ghcr.io/emigrante/guiderr:latest**.',
        '**Käyttäjien toiveet:** Oma valikkokohta ylläpitäjälle muiden käyttäjien toiveista. Merkki näyttää, montako toivetta odottaa sinua. **Omat toiveet** -kohdassa ovat nyt vain omasi.',
        '**Listat Lisää toive -sivulla:** Nyt pinnalla, Suosituimmat, Parhaiksi arvioidut, Elokuvateattereissa nyt, Katsotuimmat elokuvateattereissa ja Nyt televisiossa.',
        '**Suoratoistopalvelut ja lajityypit:** Rajaa Netflixin, HBO Maxin, Disney+:n, Yle Areenan ja muiden mukaan sekä 22 lajityypin, kuten toiminnan, draaman, tosi-tv:n ja animen, mukaan.',
        '**Suomi ja Ruotsi** -teema näyttää suomalaiset ja ruotsalaiset nimikkeet. Norjaksi, ruotsiksi ja tanskaksi teema näyttää skandinaaviset nimikkeet.',
        '**Trakt (valinnainen):** Lisää ilmainen Traktin Client ID hallintapaneelissa, niin saat listat **Katsotuimmat** ja **Ladatuimmat**.',
        '**Asennusskripti Linuxille:** tunnistaa jakelun itse, asentaa Dockerilla tai Node.js:llä ja voi määrittää Nginxin, Apachen tai Caddyn HTTPS:llä. Katso README.',
        'Toiveet, merkit ja ilmoitukset päivittyvät itsestään minuutin välein.',
      ],
      en: [
        '**New name and new logo: Guiderr.** The Docker image is **ghcr.io/emigrante/guiderr:latest**.',
        '**User wishes:** A menu item of its own for the admin with the other users\' wishes. A badge shows how many are waiting for you. **My wishes** now holds only your own.',
        '**Top lists on Add a wish:** Trending, Most popular, Top rated, In cinemas now, Box office hits and On TV now.',
        '**Streaming services and genres:** Filter on Netflix, HBO Max, Disney+, Prime Video and more, and on 22 genres such as action, drama, reality and anime.',
        '**Nordic** follows your language: Norwegian, Swedish and Danish titles in those languages, Finnish and Swedish titles in Finnish.',
        '**Trakt (optional):** Add a free Trakt Client ID in the admin panel to get the lists **Most watched** and **Most downloaded**.',
        '**Install script for Linux:** detects the distribution, installs with Docker or Node.js, and can set up Nginx, Apache or Caddy with HTTPS. See the README.',
        'Wishes, badges and notifications refresh by themselves every minute.',
      ],
    },
  },
];

/** Compares x.y.z versions: negative when a is older than b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

/**
 * Entries the admin has not seen, newest first: those up to the running version and newer than the last one
 * they closed. An admin who has never seen the window gets only the newest entry, not the whole history.
 */
export function unseenChangelog(appVersion: string, seen: string | null | undefined): ChangelogEntry[] {
  const released = CHANGELOG.filter((e) => !appVersion || compareVersions(e.version, appVersion) <= 0);
  if (!seen) return released.slice(0, 1);
  return released.filter((e) => compareVersions(e.version, seen) > 0);
}
