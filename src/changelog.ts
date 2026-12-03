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
    version: '1.3.0',
    date: '2026-12-03',
    items: {
      no: [
        '**Nytt navn: Guiderr.** Appen het tidligere EmiGuide og har fått ny logo. Docker-imaget heter nå **ghcr.io/emigrante/guiderr:latest**. Bytt til det i docker-compose.yml. Det gamle navnet får oppdateringer en stund til.',
        '**Brukerønsker:** Et eget menypunkt for admin med ønskene fra de andre brukerne. Et merke viser hvor mange som venter på deg. Under **Mine ønsker** ligger nå bare dine egne.',
        '**Topplister under Legg til ønske:** Trender nå, Mest populære, Best vurdert, På kino nå, Mest sett på kino og Går på TV nå.',
        '**Strømmetjenester og sjangre:** Filtrer på Netflix, HBO Max, Disney+, NRK TV, TV 2 Play og flere, og på 22 sjangre som action, drama, reality og anime.',
        '**Nordisk** følger språket ditt: norske, svenske og danske titler på norsk, svensk og dansk, og finske og svenske titler på finsk.',
        '**Trakt (valgfritt):** Legg inn en gratis Trakt Client ID i Adminpanelet for å få listene **Mest sett** og **Mest lastet ned**.',
        'Ønsker, merker og varsler oppdateres av seg selv hvert minutt.',
      ],
      sv: [
        '**Nytt namn: Guiderr.** Appen hette tidigare EmiGuide och har fått en ny logotyp. Docker-avbilden heter nu **ghcr.io/emigrante/guiderr:latest**. Byt till den i docker-compose.yml. Det gamla namnet får uppdateringar ett tag till.',
        '**Användarnas önskemål:** En egen menypunkt för admin med de andra användarnas önskemål. En bricka visar hur många som väntar på dig. Under **Mina önskemål** finns nu bara dina egna.',
        '**Topplistor under Lägg till önskemål:** Trendar nu, Mest populära, Bäst betyg, På bio nu, Mest sedda på bio och Går på tv nu.',
        '**Streamingtjänster och genrer:** Filtrera på Netflix, HBO Max, Disney+, SVT Play, TV4 Play med flera, och på 22 genrer som action, drama, reality och anime.',
        '**Nordiskt** följer ditt språk: norska, svenska och danska titlar på norska, svenska och danska, och finska och svenska titlar på finska.',
        '**Trakt (valfritt):** Lägg in ett gratis Trakt Client ID i Adminpanelen för att få listorna **Mest sedda** och **Mest nedladdade**.',
        'Önskemål, brickor och aviseringar uppdateras av sig själva varje minut.',
      ],
      da: [
        '**Nyt navn: Guiderr.** Appen hed tidligere EmiGuide og har fået et nyt logo. Docker-imaget hedder nu **ghcr.io/emigrante/guiderr:latest**. Skift til det i docker-compose.yml. Det gamle navn får opdateringer et stykke tid endnu.',
        '**Brugerønsker:** Et særskilt menupunkt for admin med de andre brugeres ønsker. Et mærke viser, hvor mange der venter på dig. Under **Mine ønsker** ligger nu kun dine egne.',
        '**Toplister under Tilføj ønske:** Trender nu, Mest populære, Bedst bedømt, I biografen nu, Mest sete i biografen og Kører på tv nu.',
        '**Streamingtjenester og genrer:** Filtrér på Netflix, HBO Max, Disney+, DRTV og flere, og på 22 genrer som action, drama, reality og anime.',
        '**Nordisk** følger dit sprog: norske, svenske og danske titler på norsk, svensk og dansk, og finske og svenske titler på finsk.',
        '**Trakt (valgfrit):** Indsæt et gratis Trakt Client ID i Adminpanelet for at få listerne **Mest sete** og **Mest downloadede**.',
        'Ønsker, mærker og notifikationer opdateres af sig selv hvert minut.',
      ],
      fi: [
        '**Uusi nimi: Guiderr.** Sovelluksen nimi oli aiemmin EmiGuide, ja sillä on uusi logo. Docker-levykuvan nimi on nyt **ghcr.io/emigrante/guiderr:latest**. Vaihda se docker-compose.yml-tiedostoon. Vanha nimi saa päivityksiä vielä jonkin aikaa.',
        '**Käyttäjien toiveet:** Oma valikkokohta ylläpitäjälle muiden käyttäjien toiveista. Merkki näyttää, montako toivetta odottaa sinua. **Omat toiveet** -kohdassa ovat nyt vain omasi.',
        '**Listat Lisää toive -sivulla:** Nyt pinnalla, Suosituimmat, Parhaiksi arvioidut, Elokuvateattereissa nyt, Katsotuimmat elokuvateattereissa ja Nyt televisiossa.',
        '**Suoratoistopalvelut ja lajityypit:** Rajaa Netflixin, HBO Maxin, Disney+:n, Yle Areenan ja muiden mukaan sekä 22 lajityypin, kuten toiminnan, draaman, tosi-tv:n ja animen, mukaan.',
        '**Suomi ja Ruotsi** -teema näyttää suomalaiset ja ruotsalaiset nimikkeet. Norjaksi, ruotsiksi ja tanskaksi teema näyttää skandinaaviset nimikkeet.',
        '**Trakt (valinnainen):** Lisää ilmainen Traktin Client ID hallintapaneelissa, niin saat listat **Katsotuimmat** ja **Ladatuimmat**.',
        'Toiveet, merkit ja ilmoitukset päivittyvät itsestään minuutin välein.',
      ],
      en: [
        '**New name: Guiderr.** The app used to be called EmiGuide and has a new logo. The Docker image is now **ghcr.io/emigrante/guiderr:latest**. Switch to it in docker-compose.yml. The old name keeps getting updates for a while.',
        '**User wishes:** A menu item of its own for the admin with the other users\' wishes. A badge shows how many are waiting for you. **My wishes** now holds only your own.',
        '**Top lists on Add a wish:** Trending, Most popular, Top rated, In cinemas now, Box office hits and On TV now.',
        '**Streaming services and genres:** Filter on Netflix, HBO Max, Disney+, Prime Video and more, and on 22 genres such as action, drama, reality and anime.',
        '**Nordic** follows your language: Norwegian, Swedish and Danish titles in those languages, Finnish and Swedish titles in Finnish.',
        '**Trakt (optional):** Add a free Trakt Client ID in the admin panel to get the lists **Most watched** and **Most downloaded**.',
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
