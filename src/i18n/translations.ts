import type { LanguageCode } from '../types';
import { ADMIN_TRANSLATIONS, type AdminTranslationDict } from './admin';

export interface LanguageMeta {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'no', label: 'Norsk', shortLabel: 'NO', locale: 'nb-NO' },
  { code: 'sv', label: 'Svenska', shortLabel: 'SV', locale: 'sv-SE' },
  { code: 'da', label: 'Dansk', shortLabel: 'DA', locale: 'da-DK' },
  { code: 'fi', label: 'Suomi', shortLabel: 'FI', locale: 'fi-FI' },
  { code: 'en', label: 'English', shortLabel: 'EN', locale: 'en-GB' },
];

export interface TranslationDict extends AdminTranslationDict {
  // Navigation & account
  navGuide: string;
  navDiscover: string;
  navRequests: string;
  /** Admin menu: the wishes of everyone else. */
  navUserRequests: string;
  /** Screen-reader text for the badge; {count} is replaced. */
  userRequestsWaitingLabel: string;
  navAdmin: string;
  signInPlex: string;
  signOut: string;
  plexAuthTitle: string;
  plexAuthDescription: string;
  openPlexAuth: string;
  waitingForPlex: string;
  switchRoleDemo: string;
  plexAccessGranted: string;
  roleAdmin: string;
  roleUser: string;
  closeModal: string;
  languageLabel: string;
  languageSystemDefault: string;
  /** First visit, before an admin exists. {admin} is replaced by the admin role name. */
  firstSetupTitle: string;
  firstSetupDescription: string;
  firstSetupAuthNotice: string;
  firstSetupLanguage: string;
  firstSetupLanguageHint: string;
  noServerAccess: string;
  // Common
  movieLabel: string;
  seriesLabel: string;
  seasonLabel: string;
  episodesLabel: string;
  viewDetails: string;
  filterAll: string;
  filterMovies: string;
  filterSeries: string;
  filterSeriesPremieres: string;
  filterSeasonPremieres: string;
  filterFinales: string;
  loadMore: string;
  retry: string;
  cancelButton: string;
  copyToClipboard: string;
  copied: string;
  errorGeneric: string;
  errorNotGuiderr: string;
  // Guide
  guideHeading: string;
  guideSubtitle: string;
  guideToday: string;
  guideTomorrow: string;
  guideEmpty: string;
  guideNotConfigured: string;
  guideDemoNotice: string;
  markerSeriesPremiere: string;
  markerSeasonPremiere: string;
  markerSeasonFinale: string;
  markerSeriesFinale: string;
  markerMidseasonFinale: string;
  releaseDigital: string;
  releasePhysical: string;
  downloadedLabel: string;
  guideYesterday: string;
  availableSince: string;
  missingLabel: string;
  atClock: string;
  notYetAvailable: string;
  unsavedTestNote: string;
  // Discover
  discoverTitle: string;
  discoverSubtitle: string;
  discoverSearchPlaceholder: string;
  themeGeneral: string;
  themeChristmas: string;
  themeEaster: string;
  themeHalloween: string;
  themeValentine: string;
  themeSummer: string;
  themeNordic: string;
  themeAutoHint: string;
  discoverEmpty: string;
  discoverNotConfigured: string;
  requestedBadge: string;
  searchResultsFor: string;
  quotaUnlimited: string;
  quotaPerDay: string;
  quotaPerWeek: string;
  quotaPerMonth: string;
  quotaPerYear: string;
  noRequestAccess: string;
  selectAllSeasons: string;
  selectNoSeasons: string;
  navUpcoming: string;
  upcomingSubtitle: string;
  upcomingUnknownHeading: string;
  upcomingLaterHeading: string;
  upcomingWaitingHeading: string;
  upcomingCinema: string;
  upcomingCinemaUnknown: string;
  upcomingDigital: string;
  upcomingEmpty: string;
  upcomingNotConfigured: string;
  seasonOnServer: string;
  seasonRequested: string;
  tabEmail: string;
  // Title details & requesting
  synopsisHeading: string;
  selectSeasons: string;
  requestAction: string;
  qualityLabel: string;
  qualityStandard: string;
  quality4k: string;
  alreadyOnServer: string;
  requestAlreadySent: string;
  requestQuotaExhausted: string;
  requestSentToast: string;
  quotaMoviesRemaining: string;
  quotaSeriesRemaining: string;
  quotaOf: string;
  // Requests page
  requestsPageTitle: string;
  requestsPageSubtitle: string;
  // Buy me a coffee
  supportTitle: string;
  supportText: string;
  supportButton: string;
  notificationsTitle: string;
  markAllRead: string;
  noNotifications: string;
  noRequests: string;
  userRequestsPageTitle: string;
  userRequestsPageSubtitle: string;
  userRequestsFilterWaiting: string;
  userRequestsFilterAll: string;
  noUserRequests: string;
  noUserRequestsWaiting: string;
  whatsNewTitle: string;
  whatsNewSubtitle: string;
  whatsNewClose: string;
  statusPending: string;
  statusApproved: string;
  statusDownloading: string;
  statusAvailable: string;
  statusDeclined: string;
  statusFailed: string;
  approveAction: string;
  declineAction: string;
  declineTitle: string;
  declineReasonLabel: string;
  declineReasonPlaceholder: string;
  declineReasonHelp: string;
  declineConfirm: string;
  declineReasonShown: string;
  statusRemoved: string;
  regretAction: string;
  regretTitle: string;
  regretReasonLabel: string;
  regretReasonPlaceholder: string;
  regretReasonHelp: string;
  regretSend: string;
  regretSentToast: string;
  regretWithdraw: string;
  regretWithdrawnToast: string;
  regretPendingShown: string;
  regretPendingAdminShown: string;
  regretDeclinedShown: string;
  regretAnswerShown: string;
  regretDecideAction: string;
  regretDecideTitle: string;
  regretUserReason: string;
  regretAnswerLabel: string;
  regretAnswerPlaceholder: string;
  regretAnswerHelp: string;
  regretDelete: string;
  regretKeep: string;
  regretDeletedToast: string;
  regretKeptToast: string;
  regretPlanLoading: string;
  regretPlanMovie: string;
  regretPlanSeries: string;
  regretPlanSeasons: string;
  regretPlanOthers: string;
  regretPlanKeptSeasons: string;
  regretPlanMissing: string;
  regretPlanPlex: string;
  regretPlanKeep: string;
  markAvailableAction: string;
  retryAction: string;
  // Admin
  adminTitle: string;
  adminSubtitle: string;
  tabIntegrations: string;
  tabSettings: string;
  tabBranding: string;
  tabWebhooks: string;
  tabUsers: string;
  tabLogs: string;
  saveConfig: string;
  testConnection: string;
  syncNow: string;
  uploadLogo: string;
  resetLogo: string;
  extractedPaletteHeading: string;
  appNameLabel: string;
  serverNameLabel: string;
  settingsLanguageLabel: string;
  settingsLanguageHelp: string;
  settingsGuideDaysLabel: string;
  settingsGuideDaysHelp: string;
  settingsTimeFormatLabel: string;
  timeFormat24: string;
  timeFormat12: string;
  approveTitle: string;
  approveFolder: string;
  approveQuality: string;
  approveFree: string;
  approveFreeOnly: string;
  approveDefault: string;
  approveAlreadyThere: string;
  approveCurrent: string;
  approveLowSpace: string;
  approveTags: string;
  approveNoTags: string;
  wishDetailsTitle: string;
  wishOpenDetails: string;
  wishedBy: string;
  wishSeasonsHeading: string;
  wishSeasonsSummary: string;
  wishSeasonsHelp: string;
  seasonNotWished: string;
  seasonOtherWish: string;
  approveChooseSeason: string;
  approveSection: string;
  settingsQuotaMovies: string;
  settingsQuotaSeries: string;
  settingsQuotaHelp: string;
  settingsSaved: string;
  tmdbHelp: string;
  arrQualityProfile: string;
  arrRootFolder: string;
  arrAutomatic: string;
  arrLoadOptions: string;
  arr4kHelp: string;
  enabledLabel: string;
  keepKeyPlaceholder: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  no: {
    ...ADMIN_TRANSLATIONS.no,
    navGuide: 'Guide',
    navDiscover: 'Legg til ønske',
    navRequests: 'Mine ønsker',
    navUserRequests: 'Brukerønsker',
    userRequestsWaitingLabel: '{count} ønsker venter på deg',
    navAdmin: 'Adminpanel',
    signInPlex: 'Logg inn med Plex',
    signOut: 'Logg ut',
    plexAuthTitle: 'Plex-autentisering',
    plexAuthDescription: 'Logg inn med din Plex-konto. Tilgang til Plex-serveren verifiseres automatisk.',
    openPlexAuth: 'Åpne Plex-innlogging',
    waitingForPlex: 'Venter på godkjenning i Plex-vindu...',
    switchRoleDemo: 'Testrolle',
    plexAccessGranted: 'Plex-servertilgang bekreftet',
    roleAdmin: 'Administrator',
    roleUser: 'Plex-bruker',
    closeModal: 'Lukk',
    languageLabel: 'Språk',
    languageSystemDefault: 'Systemstandard',
    firstSetupTitle: 'Klar for førstegangsoppsett — koble til din egen Plex-konto',
    firstSetupDescription: 'Denne installasjonen har ingen administrator ennå. Første Plex-bruker som logger inn blir administrator og velger sin egen Plex-server.',
    firstSetupAuthNotice: 'Fersk installasjon uten eier: Den første som logger inn med sin Plex-konto blir automatisk {admin} og kan velge egen Plex-server.',
    firstSetupLanguage: 'Språk',
    firstSetupLanguageHint: 'Blir systemspråket når administratorkontoen opprettes. Kan endres senere i adminpanelet.',
    noServerAccess: 'Brukeren har ikke tilgang til den konfigurerte Plex-serveren.',
    movieLabel: 'Film',
    seriesLabel: 'Serie',
    seasonLabel: 'Sesong',
    episodesLabel: 'episoder',
    viewDetails: 'Se detaljer',
    filterAll: 'Alle',
    filterMovies: 'Filmer',
    filterSeries: 'Serier',
    filterSeriesPremieres: 'Seriepremierer',
    filterSeasonPremieres: 'Sesongpremierer',
    filterFinales: 'Avslutninger',
    loadMore: 'Vis flere',
    retry: 'Prøv igjen',
    cancelButton: 'Avbryt',
    copyToClipboard: 'Kopier',
    copied: 'Kopiert',
    errorGeneric: 'Noe gikk galt',
    errorNotGuiderr: 'Fikk svar fra noe annet enn Guiderr (HTTP {status}), ofte en proxy foran Guiderr som viser sin egen feilside. Åpne Guiderr direkte, f.eks. http://server-ip:3000, for å se den egentlige feilen.',
    guideHeading: 'Kommer til {server}',
    guideSubtitle: 'Filmer og episoder som kommer de neste {days} dagene.',
    guideToday: 'I dag',
    guideTomorrow: 'I morgen',
    guideEmpty: 'Ingenting planlagt i denne perioden.',
    guideNotConfigured: 'Sonarr eller Radarr er ikke satt opp ennå. Administrator kan legge dem inn i Adminpanelet.',
    guideDemoNotice: 'Demodata vises fordi Sonarr og Radarr ikke er satt opp.',
    markerSeriesPremiere: 'Seriepremiere',
    markerSeasonPremiere: 'Sesongpremiere',
    markerSeasonFinale: 'Sesongavslutning',
    markerSeriesFinale: 'Serieavslutning',
    markerMidseasonFinale: 'Midtsesongavslutning',
    releaseDigital: 'Digital utgivelse',
    releasePhysical: 'Blu-ray/DVD',
    downloadedLabel: 'Lastet ned',
    guideYesterday: 'I går',
    availableSince: 'Tilgjengelig {date}',
    missingLabel: 'Mangler',
    atClock: 'kl.',
    notYetAvailable: 'Ikke tilgjengelig ennå',
    unsavedTestNote: '(ikke lagret ennå)',
    discoverTitle: 'Legg til ønske',
    discoverSubtitle: 'Populære filmer og serier som ikke finnes på serveren ennå.',
    discoverSearchPlaceholder: 'Søk etter film eller serie...',
    themeGeneral: 'Generelt',
    themeChristmas: 'Jul',
    themeEaster: 'Påske',
    themeHalloween: 'Halloween',
    themeValentine: 'Valentinsdag',
    themeSummer: 'Sommer',
    themeNordic: 'Nordisk',
    themeAutoHint: 'Valgt automatisk etter årstiden',
    discoverEmpty: 'Fant ingen titler som ikke allerede er på serveren.',
    discoverNotConfigured: 'TMDB er ikke satt opp. Administrator må legge inn en TMDB API-nøkkel i Adminpanelet.',
    requestedBadge: 'Ønsket',
    searchResultsFor: 'Søkeresultater for «{q}»',
    quotaUnlimited: 'Ubegrenset',
    quotaPerDay: 'per dag',
    quotaPerWeek: 'per uke',
    quotaPerMonth: 'per måned',
    quotaPerYear: 'per år',
    noRequestAccess: 'Du har ikke tilgang til å ønske dette. Kontakt administrator.',
    selectAllSeasons: 'Velg alle',
    selectNoSeasons: 'Fjern alle',
    navUpcoming: 'Filmer som kommer',
    upcomingSubtitle: 'Filmer som er lagt til og lastes ned automatisk så snart de kommer ut digitalt. Datoen for digital utgivelse er ikke kjent ennå for disse, men kinodatoen vises når den finnes.',
    upcomingUnknownHeading: 'Venter på dato for digital utgivelse',
    upcomingLaterHeading: 'Digital utgivelse senere enn guiden ({days} dager)',
    upcomingWaitingHeading: 'Ute digitalt, venter på nedlasting',
    upcomingCinema: 'Kino {date}',
    upcomingCinemaUnknown: 'Kinodato ukjent',
    upcomingDigital: 'Digitalt {date}',
    upcomingEmpty: 'Ingen filmer venter akkurat nå.',
    upcomingNotConfigured: 'Radarr er ikke satt opp ennå. Administrator kan legge det inn i Adminpanelet.',
    seasonOnServer: 'På serveren',
    seasonRequested: 'Ønsket',
    tabEmail: 'E-post',
    synopsisHeading: 'Handling',
    selectSeasons: 'Velg sesonger',
    requestAction: 'Send ønske',
    qualityLabel: 'Kvalitet',
    qualityStandard: 'Standard',
    quality4k: '4K',
    alreadyOnServer: 'Finnes allerede på {server}',
    requestAlreadySent: 'Ønske registrert',
    requestQuotaExhausted: 'Kvote oppbrukt',
    requestSentToast: 'Ønske sendt',
    quotaMoviesRemaining: 'Filmkvote igjen',
    quotaSeriesRemaining: 'Seriekvote igjen',
    quotaOf: 'av',
    requestsPageTitle: 'Ønsker & kvoter',
    requestsPageSubtitle: 'Følg status på ønskene dine. Du får varsel når et ønske blir godkjent og når tittelen er klar.',
    supportTitle: 'Liker du Guiderr?',
    supportText: 'Guiderr er gratis og åpen kildekode, utviklet på fritiden. En kaffe holder utviklingen i gang.',
    supportButton: 'Spander en kaffe',
    notificationsTitle: 'Varsler',
    markAllRead: 'Merk alle som lest',
    noNotifications: 'Ingen nye varsler ennå.',
    noRequests: 'Ingen ønsker registrert.',
    userRequestsPageTitle: 'Brukernes ønsker',
    userRequestsPageSubtitle: 'Ønsker fra de andre brukerne. Godkjenn eller avslå dem her. Tallet i menyen viser hvor mange som venter på deg.',
    userRequestsFilterWaiting: 'Venter på deg',
    userRequestsFilterAll: 'Alle',
    noUserRequests: 'Ingen ønsker fra andre brukere ennå.',
    noUserRequestsWaiting: 'Ingen ønsker venter på deg.',
    whatsNewTitle: 'Nyheter i Guiderr',
    whatsNewSubtitle: 'Dette er nytt siden sist du var innom.',
    whatsNewClose: 'Den er grei',
    statusPending: 'Venter på godkjenning',
    statusApproved: 'Godkjent',
    statusDownloading: 'Laster ned',
    statusAvailable: 'Tilgjengelig',
    statusDeclined: 'Avslått',
    statusFailed: 'Feilet',
    approveAction: 'Godkjenn',
    declineAction: 'Avslå',
    declineTitle: 'Avslå ønsket?',
    declineReasonLabel: 'Årsak (valgfritt)',
    declineReasonPlaceholder: 'For eksempel: finnes allerede på en annen strømmetjeneste',
    declineReasonHelp: 'Brukeren ser årsaken på ønsket, i varselet og i e-posten. Du kan la feltet stå tomt.',
    declineConfirm: 'Avslå',
    declineReasonShown: 'Årsak: {reason}',
    statusRemoved: 'Slettet',
    regretAction: 'Angre',
    regretTitle: 'Angre ønsket?',
    regretReasonLabel: 'Hvorfor angrer du? (valgfritt)',
    regretReasonPlaceholder: 'F.eks. at den ikke var så god som ventet',
    regretReasonHelp: 'Administrator får beskjed og bestemmer om den skal slettes fra serveren. Du får svar på e-post.',
    regretSend: 'Send angring',
    regretSentToast: 'Angringen er sendt til administrator',
    regretWithdraw: 'Trekk tilbake angring',
    regretWithdrawnToast: 'Angringen er trukket tilbake',
    regretPendingShown: 'Angret – venter på administrator',
    regretPendingAdminShown: '{user} angrer og ber om sletting',
    regretDeclinedShown: 'Angringen ble avslått, den beholdes på serveren',
    regretAnswerShown: 'Svar fra administrator: {answer}',
    regretDecideAction: 'Ta stilling til angring',
    regretDecideTitle: 'Slette eller beholde?',
    regretUserReason: 'Årsak fra {user}: {reason}',
    regretAnswerLabel: 'Svar til {user} (valgfritt)',
    regretAnswerPlaceholder: 'F.eks. at andre fortsatt ser på den',
    regretAnswerHelp: 'Svaret vises på ønsket og i e-posten til brukeren.',
    regretDelete: 'Slett',
    regretKeep: 'Behold',
    regretDeletedToast: 'Angringen er godkjent',
    regretKeptToast: 'Beholdt, brukeren får beskjed',
    regretPlanLoading: 'Ser hva som vil bli slettet …',
    regretPlanMovie: 'Slett: filmen og filene fjernes fra {service}.',
    regretPlanSeries: 'Slett: serien og alle filene fjernes fra {service}.',
    regretPlanSeasons: 'Slett: filene i sesong {seasons} slettes, og sesongene overvåkes ikke lenger i {service}. Resten av serien blir liggende.',
    regretPlanOthers: '{users} har også ønsket dette, så det blir liggende. Slett fjerner bare ønsket til {user}.',
    regretPlanKeptSeasons: 'Sesong {seasons} beholdes fordi {users} også har ønsket den.',
    regretPlanMissing: 'Finnes ikke lenger i {service}. Slett fjerner bare ønsket.',
    regretPlanPlex: 'Plex skanner biblioteket etterpå, så tittelen forsvinner der også.',
    regretPlanKeep: 'Behold: alt blir liggende, og {user} får beskjed.',
    markAvailableAction: 'Marker tilgjengelig',
    retryAction: 'Prøv igjen',
    adminTitle: 'Adminpanel & integrasjoner',
    adminSubtitle: 'Konfigurer Plex, TMDB, Sonarr, Radarr, språk, guide, webhooks og fargepalett.',
    tabIntegrations: 'Integrasjoner',
    tabSettings: 'Innstillinger',
    tabBranding: 'Logo & Fargepalett',
    tabWebhooks: 'Webhooks & Push',
    tabUsers: 'Plex-brukere',
    tabLogs: 'Systemlogg',
    saveConfig: 'Lagre konfigurasjon',
    testConnection: 'Test tilkobling',
    syncNow: 'Synkroniser nå',
    uploadLogo: 'Last opp logo (PNG / SVG / JPG)',
    resetLogo: 'Tilbakestill standard',
    extractedPaletteHeading: 'Automatisk generert fargepalett fra logo',
    appNameLabel: 'Applikasjonsnavn',
    serverNameLabel: 'Servernavn (vises på forsiden)',
    settingsLanguageLabel: 'Systemspråk',
    settingsLanguageHelp: 'Språket alle ser som standard, også titler på filmer og serier. Brukere kan velge eget språk i toppmenyen.',
    settingsGuideDaysLabel: 'Dager fremover i guiden',
    settingsGuideDaysHelp: 'Hvor mange dager frem i tid forsiden viser (1–90).',
    settingsTimeFormatLabel: 'Klokke',
    timeFormat24: '24-timers (21:00)',
    timeFormat12: '12-timers (9:00 PM)',
    approveTitle: 'Godkjenn ønske',
    approveFolder: 'Lagres i mappe',
    approveQuality: 'Kvalitetsprofil',
    approveFree: '{free} ledig av {total}',
    approveFreeOnly: '{free} ledig',
    approveDefault: 'standard',
    approveAlreadyThere: 'Finnes allerede i {app}. Den blir liggende i mappen sin, og velger du en annen kvalitetsprofil, endres den.',
    approveCurrent: 'nåværende',
    approveLowSpace: 'Lite ledig plass',
    approveTags: 'Tagger',
    approveNoTags: 'Ingen tagger er laget i {app} ennå.',
    wishDetailsTitle: 'Ønske',
    wishOpenDetails: 'Vis detaljer',
    wishedBy: 'Ønsket av {user} · {date}',
    wishSeasonsHeading: 'Sesonger',
    wishSeasonsSummary: '{wished} av {total} sesonger ønsket',
    wishSeasonsHelp: 'Huk av sesongene som skal legges til. Du kan ta med sesonger som ikke er ønsket, eller la noen være.',
    seasonNotWished: 'Ikke ønsket',
    seasonOtherWish: 'I et annet ønske',
    approveChooseSeason: 'Velg minst én sesong.',
    approveSection: 'Send til {app}',
    settingsQuotaMovies: 'Standard filmkvote',
    settingsQuotaSeries: 'Standard seriekvote',
    settingsQuotaHelp: 'Gjelder nye brukere. Kvoten for eksisterende brukere endres under Plex-brukere.',
    settingsSaved: 'Innstillinger lagret.',
    tmdbHelp: 'Brukes til populære titler, høytidsfilmer og offisielle titler på valgt språk. Gratis nøkkel fra themoviedb.org → Innstillinger → API.',
    arrQualityProfile: 'Kvalitetsprofil',
    arrRootFolder: 'Rotmappe',
    arrAutomatic: 'Automatisk (første)',
    arrLoadOptions: 'Hent profiler',
    arr4kHelp: 'Valgfri egen server for 4K-innhold. Brukere kan da velge 4K når de sender ønske.',
    enabledLabel: 'Aktiv',
    keepKeyPlaceholder: 'La stå tom for å beholde nøkkel',
  },
  sv: {
    ...ADMIN_TRANSLATIONS.sv,
    navGuide: 'Guide',
    navDiscover: 'Lägg till önskemål',
    navRequests: 'Mina önskemål',
    navUserRequests: 'Användarnas önskemål',
    userRequestsWaitingLabel: '{count} önskemål väntar på dig',
    navAdmin: 'Adminpanel',
    signInPlex: 'Logga in med Plex',
    signOut: 'Logga ut',
    plexAuthTitle: 'Plex-autentisering',
    plexAuthDescription: 'Logga in med ditt Plex-konto. Åtkomst till Plex-servern verifieras automatiskt.',
    openPlexAuth: 'Öppna Plex-inloggning',
    waitingForPlex: 'Väntar på godkännande i Plex-fönster...',
    switchRoleDemo: 'Testroll',
    plexAccessGranted: 'Plex-serveråtkomst bekräftad',
    roleAdmin: 'Administratör',
    roleUser: 'Plex-användare',
    closeModal: 'Stäng',
    languageLabel: 'Språk',
    languageSystemDefault: 'Systemstandard',
    firstSetupTitle: 'Redo för första konfigurationen — anslut ditt eget Plex-konto',
    firstSetupDescription: 'Den här installationen har ingen administratör ännu. Den första Plex-användaren som loggar in blir administratör och väljer sin egen Plex-server.',
    firstSetupAuthNotice: 'Ny installation utan ägare: Den första som loggar in med sitt Plex-konto blir automatiskt {admin} och kan välja sin egen Plex-server.',
    firstSetupLanguage: 'Språk',
    firstSetupLanguageHint: 'Blir systemspråk när administratörskontot skapas. Kan ändras senare i adminpanelen.',
    noServerAccess: 'Användaren har inte åtkomst till den konfigurerade Plex-servern.',
    movieLabel: 'Film',
    seriesLabel: 'Serie',
    seasonLabel: 'Säsong',
    episodesLabel: 'avsnitt',
    viewDetails: 'Visa detaljer',
    filterAll: 'Alla',
    filterMovies: 'Filmer',
    filterSeries: 'Serier',
    filterSeriesPremieres: 'Seriepremiärer',
    filterSeasonPremieres: 'Säsongspremiärer',
    filterFinales: 'Avslutningar',
    loadMore: 'Visa fler',
    retry: 'Försök igen',
    cancelButton: 'Avbryt',
    copyToClipboard: 'Kopiera',
    copied: 'Kopierat',
    errorGeneric: 'Något gick fel',
    errorNotGuiderr: 'Fick svar från något annat än Guiderr (HTTP {status}), ofta en proxy framför Guiderr som visar sin egen felsida. Öppna Guiderr direkt, t.ex. http://server-ip:3000, för att se det egentliga felet.',
    guideHeading: 'Kommer till {server}',
    guideSubtitle: 'Filmer och avsnitt som kommer de närmaste {days} dagarna.',
    guideToday: 'I dag',
    guideTomorrow: 'I morgon',
    guideEmpty: 'Inget planerat under den här perioden.',
    guideNotConfigured: 'Sonarr eller Radarr är inte konfigurerade ännu. Administratören kan lägga till dem i Adminpanelen.',
    guideDemoNotice: 'Demodata visas eftersom Sonarr och Radarr inte är konfigurerade.',
    markerSeriesPremiere: 'Seriepremiär',
    markerSeasonPremiere: 'Säsongspremiär',
    markerSeasonFinale: 'Säsongsavslutning',
    markerSeriesFinale: 'Serieavslutning',
    markerMidseasonFinale: 'Mitt-säsongsavslutning',
    releaseDigital: 'Digital release',
    releasePhysical: 'Blu-ray/DVD',
    downloadedLabel: 'Nedladdad',
    guideYesterday: 'I går',
    availableSince: 'Tillgänglig {date}',
    missingLabel: 'Saknas',
    atClock: 'kl.',
    notYetAvailable: 'Inte tillgänglig ännu',
    unsavedTestNote: '(inte sparat ännu)',
    discoverTitle: 'Lägg till önskemål',
    discoverSubtitle: 'Populära filmer och serier som inte finns på servern ännu.',
    discoverSearchPlaceholder: 'Sök efter film eller serie...',
    themeGeneral: 'Allmänt',
    themeChristmas: 'Jul',
    themeEaster: 'Påsk',
    themeHalloween: 'Halloween',
    themeValentine: 'Alla hjärtans dag',
    themeSummer: 'Sommar',
    themeNordic: 'Nordiskt',
    themeAutoHint: 'Valt automatiskt efter årstiden',
    discoverEmpty: 'Hittade inga titlar som inte redan finns på servern.',
    discoverNotConfigured: 'TMDB är inte konfigurerat. Administratören måste lägga in en TMDB API-nyckel i Adminpanelen.',
    requestedBadge: 'Önskad',
    searchResultsFor: 'Sökresultat för ”{q}”',
    quotaUnlimited: 'Obegränsad',
    quotaPerDay: 'per dag',
    quotaPerWeek: 'per vecka',
    quotaPerMonth: 'per månad',
    quotaPerYear: 'per år',
    noRequestAccess: 'Du har inte behörighet att önska detta. Kontakta administratören.',
    selectAllSeasons: 'Välj alla',
    selectNoSeasons: 'Avmarkera alla',
    navUpcoming: 'Filmer som kommer',
    upcomingSubtitle: 'Filmer som har lagts till och laddas ner automatiskt så fort de släpps digitalt. Datumet för digital release är inte känt ännu, men biopremiären visas när den finns.',
    upcomingUnknownHeading: 'Väntar på datum för digital release',
    upcomingLaterHeading: 'Digital release senare än guiden ({days} dagar)',
    upcomingWaitingHeading: 'Släppt digitalt, väntar på nedladdning',
    upcomingCinema: 'Bio {date}',
    upcomingCinemaUnknown: 'Biopremiär okänd',
    upcomingDigital: 'Digitalt {date}',
    upcomingEmpty: 'Inga filmer väntar just nu.',
    upcomingNotConfigured: 'Radarr är inte konfigurerat ännu. Administratören kan lägga till det i Adminpanelen.',
    seasonOnServer: 'På servern',
    seasonRequested: 'Önskad',
    tabEmail: 'E-post',
    synopsisHeading: 'Handling',
    selectSeasons: 'Välj säsonger',
    requestAction: 'Skicka önskemål',
    qualityLabel: 'Kvalitet',
    qualityStandard: 'Standard',
    quality4k: '4K',
    alreadyOnServer: 'Finns redan på {server}',
    requestAlreadySent: 'Önskemål registrerat',
    requestQuotaExhausted: 'Kvoten är slut',
    requestSentToast: 'Önskemål skickat',
    quotaMoviesRemaining: 'Filmkvot kvar',
    quotaSeriesRemaining: 'Seriekvot kvar',
    quotaOf: 'av',
    requestsPageTitle: 'Önskemål & kvoter',
    requestsPageSubtitle: 'Följ status på dina önskemål. Du får en avisering när ett önskemål godkänns och när titeln är klar.',
    supportTitle: 'Gillar du Guiderr?',
    supportText: 'Guiderr är gratis och öppen källkod, utvecklat på fritiden. En kaffe håller utvecklingen igång.',
    supportButton: 'Bjud på en kaffe',
    notificationsTitle: 'Aviseringar',
    markAllRead: 'Markera alla som lästa',
    noNotifications: 'Inga nya aviseringar ännu.',
    noRequests: 'Inga önskemål registrerade.',
    userRequestsPageTitle: 'Användarnas önskemål',
    userRequestsPageSubtitle: 'Önskemål från de andra användarna. Godkänn eller avslå dem här. Siffran i menyn visar hur många som väntar på dig.',
    userRequestsFilterWaiting: 'Väntar på dig',
    userRequestsFilterAll: 'Alla',
    noUserRequests: 'Inga önskemål från andra användare ännu.',
    noUserRequestsWaiting: 'Inga önskemål väntar på dig.',
    whatsNewTitle: 'Nyheter i Guiderr',
    whatsNewSubtitle: 'Det här är nytt sedan du var här senast.',
    whatsNewClose: 'Uppfattat',
    statusPending: 'Väntar på godkännande',
    statusApproved: 'Godkänd',
    statusDownloading: 'Laddar ner',
    statusAvailable: 'Tillgänglig',
    statusDeclined: 'Avslagen',
    statusFailed: 'Misslyckades',
    approveAction: 'Godkänn',
    declineAction: 'Avslå',
    declineTitle: 'Avslå önskemålet?',
    declineReasonLabel: 'Orsak (valfritt)',
    declineReasonPlaceholder: 'Till exempel: finns redan på en annan strömningstjänst',
    declineReasonHelp: 'Användaren ser orsaken på önskemålet, i aviseringen och i e-postmeddelandet. Du kan lämna fältet tomt.',
    declineConfirm: 'Avslå',
    declineReasonShown: 'Orsak: {reason}',
    statusRemoved: 'Borttaget',
    regretAction: 'Ångra',
    regretTitle: 'Ångra önskemålet?',
    regretReasonLabel: 'Varför ångrar du det? (valfritt)',
    regretReasonPlaceholder: 'T.ex. att den inte var så bra som väntat',
    regretReasonHelp: 'Administratören får besked och bestämmer om den ska tas bort från servern. Du får svar via e-post.',
    regretSend: 'Skicka ånger',
    regretSentToast: 'Ångern är skickad till administratören',
    regretWithdraw: 'Dra tillbaka ånger',
    regretWithdrawnToast: 'Ångern är tillbakadragen',
    regretPendingShown: 'Ångrad – väntar på administratören',
    regretPendingAdminShown: '{user} ångrar och ber om borttagning',
    regretDeclinedShown: 'Ångern avslogs, den behålls på servern',
    regretAnswerShown: 'Svar från administratören: {answer}',
    regretDecideAction: 'Ta ställning till ånger',
    regretDecideTitle: 'Ta bort eller behålla?',
    regretUserReason: 'Orsak från {user}: {reason}',
    regretAnswerLabel: 'Svar till {user} (valfritt)',
    regretAnswerPlaceholder: 'T.ex. att andra fortfarande tittar på den',
    regretAnswerHelp: 'Svaret visas på önskemålet och i e-postmeddelandet till användaren.',
    regretDelete: 'Ta bort',
    regretKeep: 'Behåll',
    regretDeletedToast: 'Ångern är godkänd',
    regretKeptToast: 'Behålls, användaren får besked',
    regretPlanLoading: 'Ser vad som skulle tas bort …',
    regretPlanMovie: 'Ta bort: filmen och filerna tas bort från {service}.',
    regretPlanSeries: 'Ta bort: serien och alla filer tas bort från {service}.',
    regretPlanSeasons: 'Ta bort: filerna i säsong {seasons} tas bort och säsongerna bevakas inte längre i {service}. Resten av serien ligger kvar.',
    regretPlanOthers: '{users} har också önskat detta, så det ligger kvar. Ta bort tar bara bort önskemålet från {user}.',
    regretPlanKeptSeasons: 'Säsong {seasons} behålls eftersom {users} också har önskat den.',
    regretPlanMissing: 'Finns inte längre i {service}. Ta bort tar bara bort önskemålet.',
    regretPlanPlex: 'Plex skannar biblioteket efteråt, så titeln försvinner där också.',
    regretPlanKeep: 'Behåll: allt ligger kvar och {user} får besked.',
    markAvailableAction: 'Markera tillgänglig',
    retryAction: 'Försök igen',
    adminTitle: 'Adminpanel & integrationer',
    adminSubtitle: 'Konfigurera Plex, TMDB, Sonarr, Radarr, språk, guide, webhooks och färgpalett.',
    tabIntegrations: 'Integrationer',
    tabSettings: 'Inställningar',
    tabBranding: 'Logo & Färgpalett',
    tabWebhooks: 'Webhooks & Push',
    tabUsers: 'Plex-användare',
    tabLogs: 'Systemlogg',
    saveConfig: 'Spara konfiguration',
    testConnection: 'Testa anslutning',
    syncNow: 'Synkronisera nu',
    uploadLogo: 'Ladda upp logo (PNG / SVG / JPG)',
    resetLogo: 'Återställ standard',
    extractedPaletteHeading: 'Automatiskt genererad färgpalett från logo',
    appNameLabel: 'Applikationsnamn',
    serverNameLabel: 'Servernamn (visas på startsidan)',
    settingsLanguageLabel: 'Systemspråk',
    settingsLanguageHelp: 'Språket alla ser som standard, även titlar på filmer och serier. Användare kan välja eget språk i toppmenyn.',
    settingsGuideDaysLabel: 'Dagar framåt i guiden',
    settingsGuideDaysHelp: 'Hur många dagar framåt startsidan visar (1–90).',
    settingsTimeFormatLabel: 'Klocka',
    timeFormat24: '24-timmars (21:00)',
    timeFormat12: '12-timmars (9:00 PM)',
    approveTitle: 'Godkänn önskemål',
    approveFolder: 'Sparas i mapp',
    approveQuality: 'Kvalitetsprofil',
    approveFree: '{free} ledigt av {total}',
    approveFreeOnly: '{free} ledigt',
    approveDefault: 'standard',
    approveAlreadyThere: 'Finns redan i {app}. Den ligger kvar i sin mapp, och väljer du en annan kvalitetsprofil ändras den.',
    approveCurrent: 'nuvarande',
    approveLowSpace: 'Lite ledigt utrymme',
    approveTags: 'Taggar',
    approveNoTags: 'Inga taggar har skapats i {app} ännu.',
    wishDetailsTitle: 'Önskemål',
    wishOpenDetails: 'Visa detaljer',
    wishedBy: 'Önskad av {user} · {date}',
    wishSeasonsHeading: 'Säsonger',
    wishSeasonsSummary: '{wished} av {total} säsonger önskade',
    wishSeasonsHelp: 'Bocka för säsongerna som ska läggas till. Du kan ta med säsonger som inte är önskade, eller hoppa över några.',
    seasonNotWished: 'Inte önskad',
    seasonOtherWish: 'I ett annat önskemål',
    approveChooseSeason: 'Välj minst en säsong.',
    approveSection: 'Skicka till {app}',
    settingsQuotaMovies: 'Standard filmkvot',
    settingsQuotaSeries: 'Standard seriekvot',
    settingsQuotaHelp: 'Gäller nya användare. Kvoten för befintliga användare ändras under Plex-användare.',
    settingsSaved: 'Inställningar sparade.',
    tmdbHelp: 'Används för populära titlar, högtidsfilmer och officiella titlar på valt språk. Gratis nyckel från themoviedb.org → Inställningar → API.',
    arrQualityProfile: 'Kvalitetsprofil',
    arrRootFolder: 'Rotmapp',
    arrAutomatic: 'Automatiskt (första)',
    arrLoadOptions: 'Hämta profiler',
    arr4kHelp: 'Valfri egen server för 4K-innehåll. Användare kan då välja 4K när de skickar önskemål.',
    enabledLabel: 'Aktiv',
    keepKeyPlaceholder: 'Lämna tomt för att behålla nyckeln',
  },
  da: {
    ...ADMIN_TRANSLATIONS.da,
    navGuide: 'Guide',
    navDiscover: 'Tilføj ønske',
    navRequests: 'Mine ønsker',
    navUserRequests: 'Brugerønsker',
    userRequestsWaitingLabel: '{count} ønsker venter på dig',
    navAdmin: 'Adminpanel',
    signInPlex: 'Log ind med Plex',
    signOut: 'Log ud',
    plexAuthTitle: 'Plex-godkendelse',
    plexAuthDescription: 'Log ind med din Plex-konto. Adgang til Plex-serveren bekræftes automatisk.',
    openPlexAuth: 'Åbn Plex-login',
    waitingForPlex: 'Venter på godkendelse i Plex-vindue...',
    switchRoleDemo: 'Testrolle',
    plexAccessGranted: 'Plex-serveradgang bekræftet',
    roleAdmin: 'Administrator',
    roleUser: 'Plex-bruger',
    closeModal: 'Luk',
    languageLabel: 'Sprog',
    languageSystemDefault: 'Systemstandard',
    firstSetupTitle: 'Klar til første opsætning — forbind din egen Plex-konto',
    firstSetupDescription: 'Denne installation har ingen administrator endnu. Den første Plex-bruger, der logger ind, bliver administrator og vælger sin egen Plex-server.',
    firstSetupAuthNotice: 'Ny installation uden ejer: Den første, der logger ind med sin Plex-konto, bliver automatisk {admin} og kan vælge sin egen Plex-server.',
    firstSetupLanguage: 'Sprog',
    firstSetupLanguageHint: 'Bliver systemsproget, når administratorkontoen oprettes. Kan ændres senere i adminpanelet.',
    noServerAccess: 'Brugeren har ikke adgang til den konfigurerede Plex-server.',
    movieLabel: 'Film',
    seriesLabel: 'Serie',
    seasonLabel: 'Sæson',
    episodesLabel: 'afsnit',
    viewDetails: 'Se detaljer',
    filterAll: 'Alle',
    filterMovies: 'Film',
    filterSeries: 'Serier',
    filterSeriesPremieres: 'Seriepremierer',
    filterSeasonPremieres: 'Sæsonpremierer',
    filterFinales: 'Afslutninger',
    loadMore: 'Vis flere',
    retry: 'Prøv igen',
    cancelButton: 'Annuller',
    copyToClipboard: 'Kopiér',
    copied: 'Kopieret',
    errorGeneric: 'Noget gik galt',
    errorNotGuiderr: 'Fik svar fra noget andet end Guiderr (HTTP {status}), ofte en proxy foran Guiderr, der viser sin egen fejlside. Åbn Guiderr direkte, f.eks. http://server-ip:3000, for at se den egentlige fejl.',
    guideHeading: 'Kommer til {server}',
    guideSubtitle: 'Film og afsnit der kommer de næste {days} dage.',
    guideToday: 'I dag',
    guideTomorrow: 'I morgen',
    guideEmpty: 'Intet planlagt i denne periode.',
    guideNotConfigured: 'Sonarr eller Radarr er ikke sat op endnu. Administratoren kan tilføje dem i Adminpanelet.',
    guideDemoNotice: 'Der vises demodata, fordi Sonarr og Radarr ikke er sat op.',
    markerSeriesPremiere: 'Seriepremiere',
    markerSeasonPremiere: 'Sæsonpremiere',
    markerSeasonFinale: 'Sæsonafslutning',
    markerSeriesFinale: 'Serieafslutning',
    markerMidseasonFinale: 'Midtsæsonafslutning',
    releaseDigital: 'Digital udgivelse',
    releasePhysical: 'Blu-ray/DVD',
    downloadedLabel: 'Downloadet',
    guideYesterday: 'I går',
    availableSince: 'Tilgængelig {date}',
    missingLabel: 'Mangler',
    atClock: 'kl.',
    notYetAvailable: 'Ikke tilgængelig endnu',
    unsavedTestNote: '(ikke gemt endnu)',
    discoverTitle: 'Tilføj ønske',
    discoverSubtitle: 'Populære film og serier, som endnu ikke findes på serveren.',
    discoverSearchPlaceholder: 'Søg efter film eller serie...',
    themeGeneral: 'Generelt',
    themeChristmas: 'Jul',
    themeEaster: 'Påske',
    themeHalloween: 'Halloween',
    themeValentine: 'Valentinsdag',
    themeSummer: 'Sommer',
    themeNordic: 'Nordisk',
    themeAutoHint: 'Valgt automatisk efter årstiden',
    discoverEmpty: 'Fandt ingen titler, som ikke allerede er på serveren.',
    discoverNotConfigured: 'TMDB er ikke sat op. Administratoren skal tilføje en TMDB API-nøgle i Adminpanelet.',
    requestedBadge: 'Ønsket',
    searchResultsFor: 'Søgeresultater for »{q}«',
    quotaUnlimited: 'Ubegrænset',
    quotaPerDay: 'pr. dag',
    quotaPerWeek: 'pr. uge',
    quotaPerMonth: 'pr. måned',
    quotaPerYear: 'pr. år',
    noRequestAccess: 'Du har ikke adgang til at ønske dette. Kontakt administratoren.',
    selectAllSeasons: 'Vælg alle',
    selectNoSeasons: 'Fravælg alle',
    navUpcoming: 'Film på vej',
    upcomingSubtitle: 'Film der er tilføjet og downloades automatisk, så snart de udkommer digitalt. Datoen for digital udgivelse kendes ikke endnu, men biografpremieren vises, når den findes.',
    upcomingUnknownHeading: 'Venter på dato for digital udgivelse',
    upcomingLaterHeading: 'Digital udgivelse senere end guiden ({days} dage)',
    upcomingWaitingHeading: 'Udkommet digitalt, venter på download',
    upcomingCinema: 'Biograf {date}',
    upcomingCinemaUnknown: 'Biografdato ukendt',
    upcomingDigital: 'Digitalt {date}',
    upcomingEmpty: 'Ingen film venter lige nu.',
    upcomingNotConfigured: 'Radarr er ikke sat op endnu. Administratoren kan tilføje det i Adminpanelet.',
    seasonOnServer: 'På serveren',
    seasonRequested: 'Ønsket',
    tabEmail: 'E-mail',
    synopsisHeading: 'Handling',
    selectSeasons: 'Vælg sæsoner',
    requestAction: 'Send ønske',
    qualityLabel: 'Kvalitet',
    qualityStandard: 'Standard',
    quality4k: '4K',
    alreadyOnServer: 'Findes allerede på {server}',
    requestAlreadySent: 'Ønske registreret',
    requestQuotaExhausted: 'Kvote opbrugt',
    requestSentToast: 'Ønske sendt',
    quotaMoviesRemaining: 'Filmkvote tilbage',
    quotaSeriesRemaining: 'Seriekvote tilbage',
    quotaOf: 'af',
    requestsPageTitle: 'Ønsker & kvoter',
    requestsPageSubtitle: 'Følg status på dine ønsker. Du får besked, når et ønske godkendes, og når titlen er klar.',
    supportTitle: 'Kan du lide Guiderr?',
    supportText: 'Guiderr er gratis og open source, udviklet i fritiden. En kop kaffe holder udviklingen i gang.',
    supportButton: 'Giv en kop kaffe',
    notificationsTitle: 'Notifikationer',
    markAllRead: 'Markér alle som læst',
    noNotifications: 'Ingen nye notifikationer endnu.',
    noRequests: 'Ingen ønsker registreret.',
    userRequestsPageTitle: 'Brugernes ønsker',
    userRequestsPageSubtitle: 'Ønsker fra de andre brugere. Godkend eller afvis dem her. Tallet i menuen viser, hvor mange der venter på dig.',
    userRequestsFilterWaiting: 'Venter på dig',
    userRequestsFilterAll: 'Alle',
    noUserRequests: 'Ingen ønsker fra andre brugere endnu.',
    noUserRequestsWaiting: 'Ingen ønsker venter på dig.',
    whatsNewTitle: 'Nyheder i Guiderr',
    whatsNewSubtitle: 'Det her er nyt, siden du sidst var forbi.',
    whatsNewClose: 'Forstået',
    statusPending: 'Afventer godkendelse',
    statusApproved: 'Godkendt',
    statusDownloading: 'Downloader',
    statusAvailable: 'Tilgængelig',
    statusDeclined: 'Afvist',
    statusFailed: 'Mislykkedes',
    approveAction: 'Godkend',
    declineAction: 'Afvis',
    declineTitle: 'Afvis ønsket?',
    declineReasonLabel: 'Årsag (valgfrit)',
    declineReasonPlaceholder: 'For eksempel: findes allerede på en anden streamingtjeneste',
    declineReasonHelp: 'Brugeren ser årsagen på ønsket, i notifikationen og i e-mailen. Du kan lade feltet stå tomt.',
    declineConfirm: 'Afvis',
    declineReasonShown: 'Årsag: {reason}',
    statusRemoved: 'Slettet',
    regretAction: 'Fortryd',
    regretTitle: 'Fortryd ønsket?',
    regretReasonLabel: 'Hvorfor fortryder du? (valgfrit)',
    regretReasonPlaceholder: 'F.eks. at den ikke var så god som ventet',
    regretReasonHelp: 'Administratoren får besked og bestemmer, om den skal slettes fra serveren. Du får svar på e-mail.',
    regretSend: 'Send fortrydelse',
    regretSentToast: 'Fortrydelsen er sendt til administratoren',
    regretWithdraw: 'Træk fortrydelse tilbage',
    regretWithdrawnToast: 'Fortrydelsen er trukket tilbage',
    regretPendingShown: 'Fortrudt – venter på administratoren',
    regretPendingAdminShown: '{user} fortryder og beder om sletning',
    regretDeclinedShown: 'Fortrydelsen blev afvist, den beholdes på serveren',
    regretAnswerShown: 'Svar fra administratoren: {answer}',
    regretDecideAction: 'Tag stilling til fortrydelse',
    regretDecideTitle: 'Slette eller beholde?',
    regretUserReason: 'Årsag fra {user}: {reason}',
    regretAnswerLabel: 'Svar til {user} (valgfrit)',
    regretAnswerPlaceholder: 'F.eks. at andre stadig ser den',
    regretAnswerHelp: 'Svaret vises på ønsket og i e-mailen til brugeren.',
    regretDelete: 'Slet',
    regretKeep: 'Behold',
    regretDeletedToast: 'Fortrydelsen er godkendt',
    regretKeptToast: 'Beholdt, brugeren får besked',
    regretPlanLoading: 'Ser hvad der vil blive slettet …',
    regretPlanMovie: 'Slet: filmen og filerne fjernes fra {service}.',
    regretPlanSeries: 'Slet: serien og alle filerne fjernes fra {service}.',
    regretPlanSeasons: 'Slet: filerne i sæson {seasons} slettes, og sæsonerne overvåges ikke længere i {service}. Resten af serien bliver liggende.',
    regretPlanOthers: '{users} har også ønsket dette, så det bliver liggende. Slet fjerner kun ønsket fra {user}.',
    regretPlanKeptSeasons: 'Sæson {seasons} beholdes, fordi {users} også har ønsket den.',
    regretPlanMissing: 'Findes ikke længere i {service}. Slet fjerner kun ønsket.',
    regretPlanPlex: 'Plex scanner biblioteket bagefter, så titlen forsvinder også der.',
    regretPlanKeep: 'Behold: alt bliver liggende, og {user} får besked.',
    markAvailableAction: 'Markér tilgængelig',
    retryAction: 'Prøv igen',
    adminTitle: 'Adminpanel & integrationer',
    adminSubtitle: 'Konfigurer Plex, TMDB, Sonarr, Radarr, sprog, guide, webhooks og farvepalet.',
    tabIntegrations: 'Integrationer',
    tabSettings: 'Indstillinger',
    tabBranding: 'Logo & Farvepalet',
    tabWebhooks: 'Webhooks & Push',
    tabUsers: 'Plex-brugere',
    tabLogs: 'Systemlog',
    saveConfig: 'Gem konfiguration',
    testConnection: 'Test forbindelse',
    syncNow: 'Synkroniser nu',
    uploadLogo: 'Upload logo (PNG / SVG / JPG)',
    resetLogo: 'Nulstil standard',
    extractedPaletteHeading: 'Automatisk genereret farvepalet fra logo',
    appNameLabel: 'Applikationsnavn',
    serverNameLabel: 'Servernavn (vises på forsiden)',
    settingsLanguageLabel: 'Systemsprog',
    settingsLanguageHelp: 'Sproget alle ser som standard, også titler på film og serier. Brugere kan vælge eget sprog i topmenuen.',
    settingsGuideDaysLabel: 'Dage frem i guiden',
    settingsGuideDaysHelp: 'Hvor mange dage frem forsiden viser (1–90).',
    settingsTimeFormatLabel: 'Ur',
    timeFormat24: '24-timers (21:00)',
    timeFormat12: '12-timers (9:00 PM)',
    approveTitle: 'Godkend ønske',
    approveFolder: 'Gemmes i mappe',
    approveQuality: 'Kvalitetsprofil',
    approveFree: '{free} ledig af {total}',
    approveFreeOnly: '{free} ledig',
    approveDefault: 'standard',
    approveAlreadyThere: 'Findes allerede i {app}. Den bliver i sin mappe, og vælger du en anden kvalitetsprofil, ændres den.',
    approveCurrent: 'nuværende',
    approveLowSpace: 'Lidt ledig plads',
    approveTags: 'Tags',
    approveNoTags: 'Der er ikke oprettet tags i {app} endnu.',
    wishDetailsTitle: 'Ønske',
    wishOpenDetails: 'Vis detaljer',
    wishedBy: 'Ønsket af {user} · {date}',
    wishSeasonsHeading: 'Sæsoner',
    wishSeasonsSummary: '{wished} af {total} sæsoner ønsket',
    wishSeasonsHelp: 'Sæt flueben ved de sæsoner, der skal tilføjes. Du kan tage sæsoner med, som ikke er ønsket, eller udelade nogle.',
    seasonNotWished: 'Ikke ønsket',
    seasonOtherWish: 'I et andet ønske',
    approveChooseSeason: 'Vælg mindst én sæson.',
    approveSection: 'Send til {app}',
    settingsQuotaMovies: 'Standard filmkvote',
    settingsQuotaSeries: 'Standard seriekvote',
    settingsQuotaHelp: 'Gælder nye brugere. Kvoten for eksisterende brugere ændres under Plex-brugere.',
    settingsSaved: 'Indstillinger gemt.',
    tmdbHelp: 'Bruges til populære titler, højtidsfilm og officielle titler på valgt sprog. Gratis nøgle fra themoviedb.org → Indstillinger → API.',
    arrQualityProfile: 'Kvalitetsprofil',
    arrRootFolder: 'Rodmappe',
    arrAutomatic: 'Automatisk (første)',
    arrLoadOptions: 'Hent profiler',
    arr4kHelp: 'Valgfri separat server til 4K-indhold. Brugere kan så vælge 4K, når de sender ønsker.',
    enabledLabel: 'Aktiv',
    keepKeyPlaceholder: 'Lad stå tom for at beholde nøglen',
  },
  fi: {
    ...ADMIN_TRANSLATIONS.fi,
    navGuide: 'Opas',
    navDiscover: 'Lisää toive',
    navRequests: 'Omat toiveet',
    navUserRequests: 'Käyttäjien toiveet',
    userRequestsWaitingLabel: '{count} toivetta odottaa sinua',
    navAdmin: 'Hallintapaneeli',
    signInPlex: 'Kirjaudu Plexillä',
    signOut: 'Kirjaudu ulos',
    plexAuthTitle: 'Plex-tunnistautuminen',
    plexAuthDescription: 'Kirjaudu Plex-tililläsi. Pääsy Plex-palvelimelle tarkistetaan automaattisesti.',
    openPlexAuth: 'Avaa Plex-kirjautuminen',
    waitingForPlex: 'Odotetaan vahvistusta Plex-ikkunassa...',
    switchRoleDemo: 'Testirooli',
    plexAccessGranted: 'Plex-palvelimen käyttöoikeus vahvistettu',
    roleAdmin: 'Ylläpitäjä',
    roleUser: 'Plex-käyttäjä',
    closeModal: 'Sulje',
    languageLabel: 'Kieli',
    languageSystemDefault: 'Järjestelmän oletus',
    firstSetupTitle: 'Valmis ensimmäiseen käyttöönottoon — yhdistä oma Plex-tilisi',
    firstSetupDescription: 'Tällä asennuksella ei ole vielä ylläpitäjää. Ensimmäisenä kirjautuva Plex-käyttäjä tulee ylläpitäjäksi ja valitsee oman Plex-palvelimensa.',
    firstSetupAuthNotice: 'Uusi asennus ilman omistajaa: Ensimmäisenä Plex-tilillään kirjautuva saa automaattisesti roolin {admin} ja voi valita oman Plex-palvelimensa.',
    firstSetupLanguage: 'Kieli',
    firstSetupLanguageHint: 'Tästä tulee järjestelmän kieli, kun ylläpitäjän tili luodaan. Voit muuttaa sitä myöhemmin hallintapaneelissa.',
    noServerAccess: 'Käyttäjällä ei ole pääsyä määritettyyn Plex-palvelimeen.',
    movieLabel: 'Elokuva',
    seriesLabel: 'Sarja',
    seasonLabel: 'Kausi',
    episodesLabel: 'jaksoa',
    viewDetails: 'Näytä tiedot',
    filterAll: 'Kaikki',
    filterMovies: 'Elokuvat',
    filterSeries: 'Sarjat',
    filterSeriesPremieres: 'Sarjojen ensi-illat',
    filterSeasonPremieres: 'Kausien ensi-illat',
    filterFinales: 'Päätösjaksot',
    loadMore: 'Näytä lisää',
    retry: 'Yritä uudelleen',
    cancelButton: 'Peruuta',
    copyToClipboard: 'Kopioi',
    copied: 'Kopioitu',
    errorGeneric: 'Jokin meni pieleen',
    errorNotGuiderr: 'Vastaus tuli jostain muusta kuin Guiderrista (HTTP {status}), usein Guiderrin edessä olevalta välityspalvelimelta, joka näyttää oman virhesivunsa. Avaa Guiderr suoraan, esim. http://server-ip:3000, nähdäksesi varsinaisen virheen.',
    guideHeading: 'Tulossa palvelimelle {server}',
    guideSubtitle: 'Elokuvat ja jaksot, jotka ilmestyvät seuraavan {days} päivän aikana.',
    guideToday: 'Tänään',
    guideTomorrow: 'Huomenna',
    guideEmpty: 'Tälle ajanjaksolle ei ole mitään suunniteltuna.',
    guideNotConfigured: 'Sonarria tai Radarria ei ole vielä määritetty. Ylläpitäjä voi lisätä ne hallintapaneelissa.',
    guideDemoNotice: 'Näytetään esimerkkitietoja, koska Sonarria ja Radarria ei ole määritetty.',
    markerSeriesPremiere: 'Sarjan ensi-ilta',
    markerSeasonPremiere: 'Kauden ensi-ilta',
    markerSeasonFinale: 'Kauden päätösjakso',
    markerSeriesFinale: 'Sarjan päätösjakso',
    markerMidseasonFinale: 'Kauden välipäätös',
    releaseDigital: 'Digijulkaisu',
    releasePhysical: 'Blu-ray/DVD',
    downloadedLabel: 'Ladattu',
    guideYesterday: 'Eilen',
    availableSince: 'Saatavilla {date}',
    missingLabel: 'Puuttuu',
    atClock: 'klo',
    notYetAvailable: 'Ei vielä saatavilla',
    unsavedTestNote: '(ei vielä tallennettu)',
    discoverTitle: 'Lisää toive',
    discoverSubtitle: 'Suosittuja elokuvia ja sarjoja, joita ei vielä ole palvelimella.',
    discoverSearchPlaceholder: 'Hae elokuvaa tai sarjaa...',
    themeGeneral: 'Yleinen',
    themeChristmas: 'Joulu',
    themeEaster: 'Pääsiäinen',
    themeHalloween: 'Halloween',
    themeValentine: 'Ystävänpäivä',
    themeSummer: 'Kesä',
    themeNordic: 'Suomi ja Ruotsi',
    themeAutoHint: 'Valittu automaattisesti vuodenajan mukaan',
    discoverEmpty: 'Ei löytynyt nimikkeitä, joita ei jo olisi palvelimella.',
    discoverNotConfigured: 'TMDB:tä ei ole määritetty. Ylläpitäjän on lisättävä TMDB API -avain hallintapaneelissa.',
    requestedBadge: 'Toivottu',
    searchResultsFor: 'Hakutulokset: ”{q}”',
    quotaUnlimited: 'Rajoittamaton',
    quotaPerDay: 'päivässä',
    quotaPerWeek: 'viikossa',
    quotaPerMonth: 'kuukaudessa',
    quotaPerYear: 'vuodessa',
    noRequestAccess: 'Sinulla ei ole oikeutta toivoa tätä. Ota yhteyttä ylläpitäjään.',
    selectAllSeasons: 'Valitse kaikki',
    selectNoSeasons: 'Poista valinnat',
    navUpcoming: 'Tulevat elokuvat',
    upcomingSubtitle: 'Elokuvat, jotka on lisätty ja ladataan automaattisesti heti, kun ne julkaistaan digitaalisesti. Digijulkaisun päivämäärää ei vielä tiedetä, mutta elokuvateatteriensi-ilta näytetään, jos se on tiedossa.',
    upcomingUnknownHeading: 'Odottaa digijulkaisun päivämäärää',
    upcomingLaterHeading: 'Digijulkaisu oppaan jakson jälkeen ({days} päivää)',
    upcomingWaitingHeading: 'Julkaistu digitaalisesti, odottaa latausta',
    upcomingCinema: 'Teatterissa {date}',
    upcomingCinemaUnknown: 'Teatteriensi-ilta tuntematon',
    upcomingDigital: 'Digitaalisesti {date}',
    upcomingEmpty: 'Mikään elokuva ei odota juuri nyt.',
    upcomingNotConfigured: 'Radarria ei ole vielä määritetty. Ylläpitäjä voi lisätä sen hallintapaneelissa.',
    seasonOnServer: 'Palvelimella',
    seasonRequested: 'Toivottu',
    tabEmail: 'Sähköposti',
    synopsisHeading: 'Juoni',
    selectSeasons: 'Valitse kaudet',
    requestAction: 'Lähetä toive',
    qualityLabel: 'Laatu',
    qualityStandard: 'Vakio',
    quality4k: '4K',
    alreadyOnServer: 'Löytyy jo palvelimelta {server}',
    requestAlreadySent: 'Toive rekisteröity',
    requestQuotaExhausted: 'Kiintiö käytetty',
    requestSentToast: 'Toive lähetetty',
    quotaMoviesRemaining: 'Elokuvakiintiötä jäljellä',
    quotaSeriesRemaining: 'Sarjakiintiötä jäljellä',
    quotaOf: '/',
    requestsPageTitle: 'Toiveet & kiintiöt',
    requestsPageSubtitle: 'Seuraa toiveidesi tilaa. Saat ilmoituksen, kun toive hyväksytään ja kun nimike on valmis.',
    supportTitle: 'Pidätkö Guiderrista?',
    supportText: 'Guiderr on ilmainen ja avointa lähdekoodia, ja sitä kehitetään vapaa-ajalla. Kahvi pitää kehityksen käynnissä.',
    supportButton: 'Tarjoa kahvi',
    notificationsTitle: 'Ilmoitukset',
    markAllRead: 'Merkitse kaikki luetuiksi',
    noNotifications: 'Ei uusia ilmoituksia.',
    noRequests: 'Ei toiveita.',
    userRequestsPageTitle: 'Käyttäjien toiveet',
    userRequestsPageSubtitle: 'Muiden käyttäjien toiveet. Hyväksy tai hylkää ne täällä. Valikon numero kertoo, montako toivetta odottaa sinua.',
    userRequestsFilterWaiting: 'Odottaa sinua',
    userRequestsFilterAll: 'Kaikki',
    noUserRequests: 'Muilta käyttäjiltä ei ole vielä toiveita.',
    noUserRequestsWaiting: 'Mikään toive ei odota sinua.',
    whatsNewTitle: 'Uutta Guiderrissa',
    whatsNewSubtitle: 'Nämä ovat uutta edellisen käyntisi jälkeen.',
    whatsNewClose: 'Selvä',
    statusPending: 'Odottaa hyväksyntää',
    statusApproved: 'Hyväksytty',
    statusDownloading: 'Ladataan',
    statusAvailable: 'Saatavilla',
    statusDeclined: 'Hylätty',
    statusFailed: 'Epäonnistui',
    approveAction: 'Hyväksy',
    declineAction: 'Hylkää',
    declineTitle: 'Hylätäänkö toive?',
    declineReasonLabel: 'Syy (valinnainen)',
    declineReasonPlaceholder: 'Esimerkiksi: löytyy jo toisesta suoratoistopalvelusta',
    declineReasonHelp: 'Käyttäjä näkee syyn toiveessa, ilmoituksessa ja sähköpostissa. Voit jättää kentän tyhjäksi.',
    declineConfirm: 'Hylkää',
    declineReasonShown: 'Syy: {reason}',
    statusRemoved: 'Poistettu',
    regretAction: 'Peru toive',
    regretTitle: 'Perutaanko toive?',
    regretReasonLabel: 'Miksi haluat perua? (valinnainen)',
    regretReasonPlaceholder: 'Esim. se ei ollut niin hyvä kuin odotin',
    regretReasonHelp: 'Ylläpitäjä saa ilmoituksen ja päättää, poistetaanko se palvelimelta. Saat vastauksen sähköpostilla.',
    regretSend: 'Lähetä poistopyyntö',
    regretSentToast: 'Poistopyyntö lähetettiin ylläpitäjälle',
    regretWithdraw: 'Peru poistopyyntö',
    regretWithdrawnToast: 'Poistopyyntö peruttiin',
    regretPendingShown: 'Poistopyyntö – odottaa ylläpitäjää',
    regretPendingAdminShown: '{user} pyytää poistoa',
    regretDeclinedShown: 'Poistopyyntö hylättiin, se säilytetään palvelimella',
    regretAnswerShown: 'Ylläpitäjän vastaus: {answer}',
    regretDecideAction: 'Käsittele poistopyyntö',
    regretDecideTitle: 'Poistetaanko vai säilytetäänkö?',
    regretUserReason: 'Syy ({user}): {reason}',
    regretAnswerLabel: 'Vastaus käyttäjälle {user} (valinnainen)',
    regretAnswerPlaceholder: 'Esim. muut katsovat sitä vielä',
    regretAnswerHelp: 'Vastaus näkyy toiveessa ja käyttäjän sähköpostissa.',
    regretDelete: 'Poista',
    regretKeep: 'Säilytä',
    regretDeletedToast: 'Poistopyyntö hyväksyttiin',
    regretKeptToast: 'Säilytetty, käyttäjälle ilmoitetaan',
    regretPlanLoading: 'Selvitetään, mitä poistettaisiin …',
    regretPlanMovie: 'Poista: elokuva ja sen tiedostot poistetaan palvelusta {service}.',
    regretPlanSeries: 'Poista: sarja ja kaikki sen tiedostot poistetaan palvelusta {service}.',
    regretPlanSeasons: 'Poista: kausien {seasons} tiedostot poistetaan, eikä {service} enää seuraa niitä. Muu sarja jää.',
    regretPlanOthers: 'Myös {users} on toivonut tätä, joten se jää. Poista poistaa vain käyttäjän {user} toiveen.',
    regretPlanKeptSeasons: 'Kaudet {seasons} säilytetään, koska myös {users} on toivonut niitä.',
    regretPlanMissing: 'Ei enää palvelussa {service}. Poista poistaa vain toiveen.',
    regretPlanPlex: 'Plex tarkistaa kirjaston jälkeenpäin, joten nimike katoaa sieltäkin.',
    regretPlanKeep: 'Säilytä: kaikki jää, ja {user} saa ilmoituksen.',
    markAvailableAction: 'Merkitse saatavilla olevaksi',
    retryAction: 'Yritä uudelleen',
    adminTitle: 'Hallintapaneeli & integraatiot',
    adminSubtitle: 'Määritä Plex, TMDB, Sonarr, Radarr, kieli, opas, webhookit ja väripaletti.',
    tabIntegrations: 'Integraatiot',
    tabSettings: 'Asetukset',
    tabBranding: 'Logo & väripaletti',
    tabWebhooks: 'Webhookit & Push',
    tabUsers: 'Plex-käyttäjät',
    tabLogs: 'Järjestelmäloki',
    saveConfig: 'Tallenna asetukset',
    testConnection: 'Testaa yhteys',
    syncNow: 'Synkronoi nyt',
    uploadLogo: 'Lataa logo (PNG / SVG / JPG)',
    resetLogo: 'Palauta oletus',
    extractedPaletteHeading: 'Logosta automaattisesti luotu väripaletti',
    appNameLabel: 'Sovelluksen nimi',
    serverNameLabel: 'Palvelimen nimi (näkyy etusivulla)',
    settingsLanguageLabel: 'Järjestelmän kieli',
    settingsLanguageHelp: 'Kieli, jonka kaikki näkevät oletuksena, myös elokuvien ja sarjojen nimissä. Käyttäjät voivat valita oman kielensä ylävalikosta.',
    settingsGuideDaysLabel: 'Päiviä eteenpäin oppaassa',
    settingsGuideDaysHelp: 'Kuinka monta päivää eteenpäin etusivu näyttää (1–90).',
    settingsTimeFormatLabel: 'Kello',
    timeFormat24: '24 tuntia (21:00)',
    timeFormat12: '12 tuntia (9:00 PM)',
    approveTitle: 'Hyväksy toive',
    approveFolder: 'Tallennetaan kansioon',
    approveQuality: 'Laatuprofiili',
    approveFree: '{free} vapaana / {total}',
    approveFreeOnly: '{free} vapaana',
    approveDefault: 'oletus',
    approveAlreadyThere: 'On jo palvelussa {app}. Se pysyy kansiossaan, ja jos valitset toisen laatuprofiilin, se vaihdetaan.',
    approveCurrent: 'nykyinen',
    approveLowSpace: 'Vähän vapaata tilaa',
    approveTags: 'Tunnisteet',
    approveNoTags: 'Palvelussa {app} ei ole vielä tunnisteita.',
    wishDetailsTitle: 'Toive',
    wishOpenDetails: 'Näytä tiedot',
    wishedBy: 'Toivoja: {user} · {date}',
    wishSeasonsHeading: 'Tuotantokaudet',
    wishSeasonsSummary: '{wished}/{total} tuotantokautta toivottu',
    wishSeasonsHelp: 'Valitse lisättävät tuotantokaudet. Voit ottaa mukaan kausia, joita ei toivottu, tai jättää joitakin pois.',
    seasonNotWished: 'Ei toivottu',
    seasonOtherWish: 'Toisessa toiveessa',
    approveChooseSeason: 'Valitse vähintään yksi tuotantokausi.',
    approveSection: 'Lähetä palveluun {app}',
    settingsQuotaMovies: 'Oletuselokuvakiintiö',
    settingsQuotaSeries: 'Oletussarjakiintiö',
    settingsQuotaHelp: 'Koskee uusia käyttäjiä. Nykyisten käyttäjien kiintiötä muutetaan kohdassa Plex-käyttäjät.',
    settingsSaved: 'Asetukset tallennettu.',
    tmdbHelp: 'Käytetään suosittuihin nimikkeisiin, juhlapyhäelokuviin ja virallisiin nimiin valitulla kielellä. Ilmainen avain: themoviedb.org → Asetukset → API.',
    arrQualityProfile: 'Laatuprofiili',
    arrRootFolder: 'Juurikansio',
    arrAutomatic: 'Automaattinen (ensimmäinen)',
    arrLoadOptions: 'Hae profiilit',
    arr4kHelp: 'Valinnainen erillinen palvelin 4K-sisällölle. Käyttäjät voivat silloin valita 4K:n toivetta lähettäessään.',
    enabledLabel: 'Käytössä',
    keepKeyPlaceholder: 'Jätä tyhjäksi säilyttääksesi avaimen',
  },
  en: {
    ...ADMIN_TRANSLATIONS.en,
    navGuide: 'Guide',
    navDiscover: 'Add a wish',
    navRequests: 'My wishes',
    navUserRequests: 'User wishes',
    userRequestsWaitingLabel: '{count} wishes waiting for you',
    navAdmin: 'Admin',
    signInPlex: 'Sign in with Plex',
    signOut: 'Sign out',
    plexAuthTitle: 'Plex Authentication',
    plexAuthDescription: 'Sign in with your Plex account. Access to the configured Plex server is verified automatically.',
    openPlexAuth: 'Open Plex Sign-In',
    waitingForPlex: 'Waiting for confirmation in Plex window...',
    switchRoleDemo: 'Test Role',
    plexAccessGranted: 'Plex server access verified',
    roleAdmin: 'Administrator',
    roleUser: 'Plex User',
    closeModal: 'Close',
    languageLabel: 'Language',
    languageSystemDefault: 'System default',
    firstSetupTitle: 'Ready for first-time setup — connect your own Plex account',
    firstSetupDescription: 'This installation has no administrator yet. The first Plex user to sign in becomes the administrator and chooses their own Plex server.',
    firstSetupAuthNotice: 'Fresh installation without an owner: the first person to sign in with their Plex account automatically becomes {admin} and can choose their own Plex server.',
    firstSetupLanguage: 'Language',
    firstSetupLanguageHint: 'Becomes the system language when the administrator account is created. You can change it later in the admin panel.',
    noServerAccess: 'This user does not have access to the configured Plex server.',
    movieLabel: 'Movie',
    seriesLabel: 'Series',
    seasonLabel: 'Season',
    episodesLabel: 'episodes',
    viewDetails: 'View details',
    filterAll: 'All',
    filterMovies: 'Movies',
    filterSeries: 'Series',
    filterSeriesPremieres: 'Series premieres',
    filterSeasonPremieres: 'Season premieres',
    filterFinales: 'Finales',
    loadMore: 'Show more',
    retry: 'Try again',
    cancelButton: 'Cancel',
    copyToClipboard: 'Copy',
    copied: 'Copied',
    errorGeneric: 'Something went wrong',
    errorNotGuiderr: 'Got an answer from something other than Guiderr (HTTP {status}), often a proxy in front of Guiderr that shows its own error page. Open Guiderr directly, such as http://server-ip:3000, to see the real error.',
    guideHeading: 'Coming to {server}',
    guideSubtitle: 'Movies and episodes arriving in the next {days} days.',
    guideToday: 'Today',
    guideTomorrow: 'Tomorrow',
    guideEmpty: 'Nothing scheduled in this period.',
    guideNotConfigured: 'Sonarr or Radarr has not been set up yet. The administrator can add them in the Admin panel.',
    guideDemoNotice: 'Showing demo data because Sonarr and Radarr are not set up.',
    markerSeriesPremiere: 'Series premiere',
    markerSeasonPremiere: 'Season premiere',
    markerSeasonFinale: 'Season finale',
    markerSeriesFinale: 'Series finale',
    markerMidseasonFinale: 'Mid-season finale',
    releaseDigital: 'Digital release',
    releasePhysical: 'Blu-ray/DVD',
    downloadedLabel: 'Downloaded',
    guideYesterday: 'Yesterday',
    availableSince: 'Available {date}',
    missingLabel: 'Missing',
    atClock: 'at',
    notYetAvailable: 'Not available yet',
    unsavedTestNote: '(not saved yet)',
    discoverTitle: 'Add a wish',
    discoverSubtitle: 'Popular movies and series that are not on the server yet.',
    discoverSearchPlaceholder: 'Search for a movie or series...',
    themeGeneral: 'General',
    themeChristmas: 'Christmas',
    themeEaster: 'Easter',
    themeHalloween: 'Halloween',
    themeValentine: "Valentine's Day",
    themeSummer: 'Summer',
    themeNordic: 'Nordic',
    themeAutoHint: 'Picked automatically for the season',
    discoverEmpty: 'No titles found that are not already on the server.',
    discoverNotConfigured: 'TMDB is not set up. The administrator needs to add a TMDB API key in the Admin panel.',
    requestedBadge: 'Wished',
    searchResultsFor: 'Search results for “{q}”',
    quotaUnlimited: 'Unlimited',
    quotaPerDay: 'per day',
    quotaPerWeek: 'per week',
    quotaPerMonth: 'per month',
    quotaPerYear: 'per year',
    noRequestAccess: 'You do not have access to wish for this. Contact the administrator.',
    selectAllSeasons: 'Select all',
    selectNoSeasons: 'Clear all',
    navUpcoming: 'Upcoming movies',
    upcomingSubtitle: 'Movies that have been added and will download automatically as soon as they are released digitally. The digital release date is not known yet, but the cinema date is shown when available.',
    upcomingUnknownHeading: 'Waiting for a digital release date',
    upcomingLaterHeading: 'Digital release later than the guide ({days} days)',
    upcomingWaitingHeading: 'Out digitally, waiting for download',
    upcomingCinema: 'Cinema {date}',
    upcomingCinemaUnknown: 'Cinema date unknown',
    upcomingDigital: 'Digital {date}',
    upcomingEmpty: 'No movies are waiting right now.',
    upcomingNotConfigured: 'Radarr has not been set up yet. The administrator can add it in the Admin panel.',
    seasonOnServer: 'On server',
    seasonRequested: 'Wished',
    tabEmail: 'E-mail',
    synopsisHeading: 'Overview',
    selectSeasons: 'Select seasons',
    requestAction: 'Send wish',
    qualityLabel: 'Quality',
    qualityStandard: 'Standard',
    quality4k: '4K',
    alreadyOnServer: 'Already on {server}',
    requestAlreadySent: 'Wish registered',
    requestQuotaExhausted: 'Quota used up',
    requestSentToast: 'Wish sent',
    quotaMoviesRemaining: 'Movie quota left',
    quotaSeriesRemaining: 'Series quota left',
    quotaOf: 'of',
    requestsPageTitle: 'Wishes & quotas',
    requestsPageSubtitle: 'Track your wishes. You are notified when a wish is approved and when the title is ready.',
    supportTitle: 'Enjoying Guiderr?',
    supportText: 'Guiderr is free and open source, built in spare time. A coffee keeps development going.',
    supportButton: 'Buy me a coffee',
    notificationsTitle: 'Notifications',
    markAllRead: 'Mark all as read',
    noNotifications: 'No new notifications yet.',
    noRequests: 'No wishes yet.',
    userRequestsPageTitle: 'User wishes',
    userRequestsPageSubtitle: 'Wishes from your other users. Approve or decline them here. The number in the menu shows how many are waiting for you.',
    userRequestsFilterWaiting: 'Waiting for you',
    userRequestsFilterAll: 'All',
    noUserRequests: 'No wishes from other users yet.',
    noUserRequestsWaiting: 'No wishes are waiting for you.',
    whatsNewTitle: "What's new in Guiderr",
    whatsNewSubtitle: 'Here is what changed since you were last here.',
    whatsNewClose: 'Got it',
    statusPending: 'Awaiting approval',
    statusApproved: 'Approved',
    statusDownloading: 'Downloading',
    statusAvailable: 'Available',
    statusDeclined: 'Declined',
    statusFailed: 'Failed',
    approveAction: 'Approve',
    declineAction: 'Decline',
    declineTitle: 'Decline the wish?',
    declineReasonLabel: 'Reason (optional)',
    declineReasonPlaceholder: 'For example: it is already on another streaming service',
    declineReasonHelp: 'The user sees the reason on the wish, in the notification and in the e-mail. You can leave it empty.',
    declineConfirm: 'Decline',
    declineReasonShown: 'Reason: {reason}',
    statusRemoved: 'Removed',
    regretAction: 'Regret',
    regretTitle: 'Regret this wish?',
    regretReasonLabel: 'Why do you regret it? (optional)',
    regretReasonPlaceholder: 'E.g. it was not as good as expected',
    regretReasonHelp: 'The administrator is told and decides whether it is deleted from the server. You get the answer by e-mail.',
    regretSend: 'Send regret',
    regretSentToast: 'Your regret was sent to the administrator',
    regretWithdraw: 'Withdraw regret',
    regretWithdrawnToast: 'Your regret was withdrawn',
    regretPendingShown: 'Regretted – waiting for the administrator',
    regretPendingAdminShown: '{user} regrets it and asks for deletion',
    regretDeclinedShown: 'The regret was declined, it stays on the server',
    regretAnswerShown: 'Answer from the administrator: {answer}',
    regretDecideAction: 'Decide on regret',
    regretDecideTitle: 'Delete or keep?',
    regretUserReason: 'Reason from {user}: {reason}',
    regretAnswerLabel: 'Answer to {user} (optional)',
    regretAnswerPlaceholder: 'E.g. that others still watch it',
    regretAnswerHelp: 'The answer is shown on the wish and in the e-mail to the user.',
    regretDelete: 'Delete',
    regretKeep: 'Keep',
    regretDeletedToast: 'The regret was approved',
    regretKeptToast: 'Kept, the user is told',
    regretPlanLoading: 'Working out what would be deleted …',
    regretPlanMovie: 'Delete: the movie and its files are removed from {service}.',
    regretPlanSeries: 'Delete: the series and all its files are removed from {service}.',
    regretPlanSeasons: 'Delete: the files of season {seasons} are deleted and the seasons are no longer monitored in {service}. The rest of the series stays.',
    regretPlanOthers: '{users} also wished for this, so it stays. Delete only removes the wish of {user}.',
    regretPlanKeptSeasons: 'Season {seasons} is kept because {users} also wished for it.',
    regretPlanMissing: 'No longer in {service}. Delete only removes the wish.',
    regretPlanPlex: 'Plex scans the library afterwards, so the title disappears there too.',
    regretPlanKeep: 'Keep: everything stays, and {user} is told.',
    markAvailableAction: 'Mark available',
    retryAction: 'Try again',
    adminTitle: 'Admin & Integrations',
    adminSubtitle: 'Configure Plex, TMDB, Sonarr, Radarr, language, guide, webhooks and colour palette.',
    tabIntegrations: 'Integrations',
    tabSettings: 'Settings',
    tabBranding: 'Logo & Palette',
    tabWebhooks: 'Webhooks & Push',
    tabUsers: 'Plex Users',
    tabLogs: 'System Log',
    saveConfig: 'Save configuration',
    testConnection: 'Test connection',
    syncNow: 'Sync now',
    uploadLogo: 'Upload logo (PNG / SVG / JPG)',
    resetLogo: 'Reset default',
    extractedPaletteHeading: 'Colour palette generated from logo',
    appNameLabel: 'Application name',
    serverNameLabel: 'Server name (shown on the front page)',
    settingsLanguageLabel: 'System language',
    settingsLanguageHelp: 'The language everyone sees by default, including movie and series titles. Users can pick their own language in the top menu.',
    settingsGuideDaysLabel: 'Days ahead in the guide',
    settingsGuideDaysHelp: 'How many days ahead the front page shows (1–90).',
    settingsTimeFormatLabel: 'Clock',
    timeFormat24: '24-hour (21:00)',
    timeFormat12: '12-hour (9:00 PM)',
    approveTitle: 'Approve wish',
    approveFolder: 'Save in folder',
    approveQuality: 'Quality profile',
    approveFree: '{free} free of {total}',
    approveFreeOnly: '{free} free',
    approveDefault: 'default',
    approveAlreadyThere: 'Already in {app}. It stays in its folder, and if you pick another quality profile, it is changed.',
    approveCurrent: 'current',
    approveLowSpace: 'Low free space',
    approveTags: 'Tags',
    approveNoTags: 'No tags have been created in {app} yet.',
    wishDetailsTitle: 'Wish',
    wishOpenDetails: 'Show details',
    wishedBy: 'Wished for by {user} · {date}',
    wishSeasonsHeading: 'Seasons',
    wishSeasonsSummary: '{wished} of {total} seasons wished for',
    wishSeasonsHelp: 'Tick the seasons to add. You can add seasons that were not wished for, or leave some out.',
    seasonNotWished: 'Not wished',
    seasonOtherWish: 'In another wish',
    approveChooseSeason: 'Choose at least one season.',
    approveSection: 'Send to {app}',
    settingsQuotaMovies: 'Default movie quota',
    settingsQuotaSeries: 'Default series quota',
    settingsQuotaHelp: 'Applies to new users. Change existing users under Plex Users.',
    settingsSaved: 'Settings saved.',
    tmdbHelp: 'Used for popular titles, holiday movies and official titles in the chosen language. Free key from themoviedb.org → Settings → API.',
    arrQualityProfile: 'Quality profile',
    arrRootFolder: 'Root folder',
    arrAutomatic: 'Automatic (first)',
    arrLoadOptions: 'Load profiles',
    arr4kHelp: 'Optional separate server for 4K content. Users can then pick 4K when sending a wish.',
    enabledLabel: 'Enabled',
    keepKeyPlaceholder: 'Leave empty to keep the key',
  },
};

export function localeFor(lang: LanguageCode): string {
  return (SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0]).locale;
}

// --- Clock (12/24 h), set from the admin panel ---------------------------------

let use12HourClock = false;

/** Called by the app whenever the system settings load or change. */
export function setTimeFormat(format: '24h' | '12h'): void {
  use12HourClock = format === '12h';
}

/** Pass to every Intl.DateTimeFormat that shows a time, so the chosen clock is used everywhere. */
export function clockOptions(): { hour12: boolean } {
  return { hour12: use12HourClock };
}

/** A time of day, e.g. "21:00" or "9:00 PM". */
export function formatTime(iso: string, lang: LanguageCode): string {
  return new Intl.DateTimeFormat(localeFor(lang), { hour: '2-digit', minute: '2-digit', ...clockOptions() }).format(new Date(iso));
}

export function formatLocalizedDateTime(iso: string | null | undefined, lang: LanguageCode): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(localeFor(lang), {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...clockOptions(),
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

/** Replaces {placeholders} in a translation string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export function formatServerText(template: string, serverName?: string): string {
  return fill(template, { server: serverName?.trim() || 'Plex' });
}
