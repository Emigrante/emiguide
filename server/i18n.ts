import type { Request } from 'express';
import type { LanguageCode } from '../src/types.ts';
import { loadStore, type StoredDatabase } from './store.ts';

/**
 * Messages the server sends to the browser, writes to the system log or puts in notifications.
 * Replies to a request use the language of the person asking (the x-language header the app sends);
 * logs and e-mails use the system language.
 */

type Texts = Record<LanguageCode, string>;

const MESSAGES = {
  // --- Sign-in and access ---
  demoDisabled: {
    en: 'Demo sign-in is disabled. Sign in with your Plex account.',
    no: 'Demo-innlogging er deaktivert. Logg inn med din Plex-konto.',
    sv: 'Demoinloggning är avstängd. Logga in med ditt Plex-konto.',
    da: 'Demo-login er slået fra. Log ind med din Plex-konto.',
    fi: 'Demokirjautuminen on poistettu käytöstä. Kirjaudu Plex-tililläsi.',
  },
  noUserFound: {
    en: 'No user found',
    no: 'Ingen bruker funnet',
    sv: 'Ingen användare hittades',
    da: 'Ingen bruger fundet',
    fi: 'Käyttäjää ei löytynyt',
  },
  userNoServerAccess: {
    en: 'This user does not have access to the configured Plex server.',
    no: 'Brukeren har ikke tilgang til den konfigurerte Plex-serveren.',
    sv: 'Användaren har inte åtkomst till den konfigurerade Plex-servern.',
    da: 'Brugeren har ikke adgang til den konfigurerede Plex-server.',
    fi: 'Käyttäjällä ei ole pääsyä määritettyyn Plex-palvelimeen.',
  },
  invalidRequest: {
    en: 'Invalid request',
    no: 'Ugyldig forespørsel',
    sv: 'Ogiltig begäran',
    da: 'Ugyldig forespørgsel',
    fi: 'Virheellinen pyyntö',
  },
  invalidLanguage: {
    en: 'Invalid language',
    no: 'Ugyldig språk',
    sv: 'Ogiltigt språk',
    da: 'Ugyldigt sprog',
    fi: 'Virheellinen kieli',
  },
  signInRequired: {
    en: 'You need to sign in with Plex',
    no: 'Krever innlogging med Plex',
    sv: 'Du måste logga in med Plex',
    da: 'Du skal logge ind med Plex',
    fi: 'Kirjaudu sisään Plexillä',
  },
  adminOnly: {
    en: 'Only administrators have access',
    no: 'Kun administrator har tilgang',
    sv: 'Endast administratörer har åtkomst',
    da: 'Kun administratorer har adgang',
    fi: 'Vain ylläpitäjillä on pääsy',
  },
  userNotFound: {
    en: 'User not found',
    no: 'Bruker ikke funnet',
    sv: 'Användaren hittades inte',
    da: 'Brugeren blev ikke fundet',
    fi: 'Käyttäjää ei löytynyt',
  },

  // --- Guide, discover and details ---
  guideFailed: {
    en: 'Could not build the guide',
    no: 'Kunne ikke bygge guiden',
    sv: 'Kunde inte bygga guiden',
    da: 'Kunne ikke bygge guiden',
    fi: 'Opasta ei voitu muodostaa',
  },
  moviesFailed: {
    en: 'Could not fetch movies',
    no: 'Kunne ikke hente filmer',
    sv: 'Kunde inte hämta filmer',
    da: 'Kunne ikke hente film',
    fi: 'Elokuvia ei voitu hakea',
  },
  calendarFailed: {
    en: 'could not fetch the calendar',
    no: 'kunne ikke hente kalender',
    sv: 'kunde inte hämta kalendern',
    da: 'kunne ikke hente kalenderen',
    fi: 'kalenteria ei voitu hakea',
  },
  tmdbTitlesFailed: {
    en: 'Could not fetch titles from TMDB',
    no: 'Kunne ikke hente titler fra TMDB',
    sv: 'Kunde inte hämta titlar från TMDB',
    da: 'Kunne ikke hente titler fra TMDB',
    fi: 'Nimikkeitä ei voitu hakea TMDB:stä',
  },
  tmdbTitleFailed: {
    en: 'Could not fetch the title from TMDB',
    no: 'Kunne ikke hente tittel fra TMDB',
    sv: 'Kunde inte hämta titeln från TMDB',
    da: 'Kunne ikke hente titlen fra TMDB',
    fi: 'Nimikettä ei voitu hakea TMDB:stä',
  },
  titleNotFound: {
    en: 'Title not found',
    no: 'Fant ikke tittelen',
    sv: 'Titeln hittades inte',
    da: 'Titlen blev ikke fundet',
    fi: 'Nimikettä ei löytynyt',
  },
  detailsFailed: {
    en: 'Could not fetch details',
    no: 'Kunne ikke hente detaljer',
    sv: 'Kunde inte hämta detaljer',
    da: 'Kunne ikke hente detaljer',
    fi: 'Tietoja ei voitu hakea',
  },

  // --- Wishes ---
  missingTmdbId: {
    en: 'TMDB id is missing',
    no: 'Mangler TMDB-id',
    sv: 'TMDB-id saknas',
    da: 'TMDB-id mangler',
    fi: 'TMDB-tunnus puuttuu',
  },
  tmdbNotSetUp: {
    en: 'TMDB is not set up in the admin panel',
    no: 'TMDB er ikke satt opp i Adminpanelet',
    sv: 'TMDB är inte konfigurerat i adminpanelen',
    da: 'TMDB er ikke sat op i adminpanelet',
    fi: 'TMDB:tä ei ole määritetty hallintapaneelissa',
  },
  no4kServer: {
    en: 'No 4K server is set up for this type',
    no: 'Ingen 4K-server er satt opp for denne typen',
    sv: 'Ingen 4K-server är konfigurerad för den här typen',
    da: 'Der er ikke sat en 4K-server op til denne type',
    fi: 'Tälle tyypille ei ole määritetty 4K-palvelinta',
  },
  noServer: {
    en: 'No server is set up for this type',
    no: 'Ingen server er satt opp for denne typen',
    sv: 'Ingen server är konfigurerad för den här typen',
    da: 'Der er ikke sat en server op til denne type',
    fi: 'Tälle tyypille ei ole määritetty palvelinta',
  },
  noPermissionMovie: {
    en: 'You are not allowed to wish for movies',
    no: 'Du har ikke tilgang til å ønske filmer',
    sv: 'Du får inte önska filmer',
    da: 'Du har ikke adgang til at ønske film',
    fi: 'Sinulla ei ole oikeutta toivoa elokuvia',
  },
  noPermissionMovie4k: {
    en: 'You are not allowed to wish for movies in 4K',
    no: 'Du har ikke tilgang til å ønske filmer i 4K',
    sv: 'Du får inte önska filmer i 4K',
    da: 'Du har ikke adgang til at ønske film i 4K',
    fi: 'Sinulla ei ole oikeutta toivoa elokuvia 4K-laatuisina',
  },
  noPermissionSeries: {
    en: 'You are not allowed to wish for series',
    no: 'Du har ikke tilgang til å ønske serier',
    sv: 'Du får inte önska serier',
    da: 'Du har ikke adgang til at ønske serier',
    fi: 'Sinulla ei ole oikeutta toivoa sarjoja',
  },
  noPermissionSeries4k: {
    en: 'You are not allowed to wish for series in 4K',
    no: 'Du har ikke tilgang til å ønske serier i 4K',
    sv: 'Du får inte önska serier i 4K',
    da: 'Du har ikke adgang til at ønske serier i 4K',
    fi: 'Sinulla ei ole oikeutta toivoa sarjoja 4K-laatuisina',
  },
  movieQuotaUsed: {
    en: 'The movie quota is used up for this period',
    no: 'Filmkvoten er brukt opp for denne perioden',
    sv: 'Filmkvoten är förbrukad för den här perioden',
    da: 'Filmkvoten er brugt op for denne periode',
    fi: 'Elokuvakiintiö on käytetty tältä jaksolta',
  },
  seriesQuotaUsed: {
    en: 'The series quota is used up for this period',
    no: 'Seriekvoten er brukt opp for denne perioden',
    sv: 'Seriekvoten är förbrukad för den här perioden',
    da: 'Seriekvoten er brugt op for denne periode',
    fi: 'Sarjakiintiö on käytetty tältä jaksolta',
  },
  duplicateSeasons: {
    en: 'There is already a wish for one or more of these seasons',
    no: 'Det finnes allerede et ønske for en eller flere av disse sesongene',
    sv: 'Det finns redan ett önskemål för en eller flera av dessa säsonger',
    da: 'Der findes allerede et ønske for en eller flere af disse sæsoner',
    fi: 'Yhdelle tai useammalle näistä kausista on jo toive',
  },
  duplicateTitle: {
    en: 'There is already a wish for this title',
    no: 'Det finnes allerede et ønske for denne tittelen',
    sv: 'Det finns redan ett önskemål för den här titeln',
    da: 'Der findes allerede et ønske for denne titel',
    fi: 'Tälle nimikkeelle on jo toive',
  },
  missingTvdb: {
    en: 'The series has no TVDB id on TMDB and cannot be added to Sonarr',
    no: 'Serien mangler TVDB-id i TMDB og kan ikke legges til i Sonarr',
    sv: 'Serien saknar TVDB-id på TMDB och kan inte läggas till i Sonarr',
    da: 'Serien mangler TVDB-id på TMDB og kan ikke tilføjes i Sonarr',
    fi: 'Sarjalla ei ole TVDB-tunnusta TMDB:ssä, joten sitä ei voi lisätä Sonarriin',
  },
  alreadyOnServer: {
    en: 'The title is already on the server',
    no: 'Tittelen finnes allerede på serveren',
    sv: 'Titeln finns redan på servern',
    da: 'Titlen findes allerede på serveren',
    fi: 'Nimike on jo palvelimella',
  },
  seasonsOnServer: {
    en: 'The selected seasons are already on the server',
    no: 'De valgte sesongene finnes allerede på serveren',
    sv: 'De valda säsongerna finns redan på servern',
    da: 'De valgte sæsoner findes allerede på serveren',
    fi: 'Valitut kaudet ovat jo palvelimella',
  },
  notifRequestSent: {
    en: 'Your wish for {title} has been sent and is awaiting approval.',
    no: 'Ønsket om {title} er sendt og venter på godkjenning.',
    sv: 'Önskemålet om {title} har skickats och väntar på godkännande.',
    da: 'Ønsket om {title} er sendt og afventer godkendelse.',
    fi: 'Toive nimikkeestä {title} on lähetetty ja odottaa hyväksyntää.',
  },
  notifApproved: {
    en: 'Your wish for {title} was approved and sent to {service}.',
    no: 'Ønsket om {title} ble godkjent og sendt til {service}.',
    sv: 'Önskemålet om {title} godkändes och skickades till {service}.',
    da: 'Ønsket om {title} blev godkendt og sendt til {service}.',
    fi: 'Toive nimikkeestä {title} hyväksyttiin ja lähetettiin palveluun {service}.',
  },
  notifAvailable: {
    en: '{title} is now available in Plex.',
    no: '{title} er nå tilgjengelig i Plex.',
    sv: '{title} finns nu i Plex.',
    da: '{title} er nu tilgængelig i Plex.',
    fi: '{title} on nyt saatavilla Plexissä.',
  },
  requestNotFound: {
    en: 'The wish was not found',
    no: 'Ønsket ble ikke funnet',
    sv: 'Önskemålet hittades inte',
    da: 'Ønsket blev ikke fundet',
    fi: 'Toivetta ei löytynyt',
  },
  invalidStatus: {
    en: 'Invalid status',
    no: 'Ugyldig status',
    sv: 'Ogiltig status',
    da: 'Ugyldig status',
    fi: 'Virheellinen tila',
  },
  serviceNotSetUp: {
    en: '{service} is not set up',
    no: '{service} er ikke satt opp',
    sv: '{service} är inte konfigurerad',
    da: '{service} er ikke sat op',
    fi: 'Palvelua {service} ei ole määritetty',
  },
  arrAddFailed: {
    en: 'Could not add to {service}: {message}',
    no: 'Kunne ikke legge til i {service}: {message}',
    sv: 'Kunde inte lägga till i {service}: {message}',
    da: 'Kunne ikke tilføje til {service}: {message}',
    fi: 'Lisääminen palveluun {service} epäonnistui: {message}',
  },

  // --- Admin settings ---
  guideDaysRange: {
    en: 'The number of days must be between 1 and 90',
    no: 'Antall dager må være mellom 1 og 90',
    sv: 'Antalet dagar måste vara mellan 1 och 90',
    da: 'Antallet af dage skal være mellem 1 og 90',
    fi: 'Päivien määrän on oltava 1–90',
  },
  invalidService: {
    en: 'Invalid service',
    no: 'Ugyldig tjeneste',
    sv: 'Ogiltig tjänst',
    da: 'Ugyldig tjeneste',
    fi: 'Virheellinen palvelu',
  },
  fillUrlAndKey: {
    en: 'Enter the URL and API key first',
    no: 'Fyll inn URL og API-nøkkel først',
    sv: 'Fyll i URL och API-nyckel först',
    da: 'Udfyld URL og API-nøgle først',
    fi: 'Anna ensin URL ja API-avain',
  },
  profilesFailed: {
    en: 'Could not fetch profiles',
    no: 'Kunne ikke hente profiler',
    sv: 'Kunde inte hämta profiler',
    da: 'Kunne ikke hente profiler',
    fi: 'Profiileja ei voitu hakea',
  },
  plexServerNotFound: {
    en: 'The selected Plex server was not found in the discovered list.',
    no: 'Fant ikke valgt Plex-server i oppdaget liste.',
    sv: 'Den valda Plex-servern finns inte i listan över hittade servrar.',
    da: 'Den valgte Plex-server blev ikke fundet på listen over fundne servere.',
    fi: 'Valittua Plex-palvelinta ei löytynyt löydettyjen palvelimien luettelosta.',
  },
  ntfySent: {
    en: 'Test notification sent to ntfy',
    no: 'Testvarsel sendt til ntfy',
    sv: 'Testavisering skickad till ntfy',
    da: 'Testnotifikation sendt til ntfy',
    fi: 'Testi-ilmoitus lähetetty ntfy:hin',
  },
  ntfyFailed: {
    en: 'Could not reach the ntfy server',
    no: 'Kunne ikke nå ntfy-server',
    sv: 'Kunde inte nå ntfy-servern',
    da: 'Kunne ikke nå ntfy-serveren',
    fi: 'ntfy-palvelimeen ei saatu yhteyttä',
  },
  logoWrongType: {
    en: 'The logo must be an image file of an allowed type',
    no: 'Logoen må være en bildefil av riktig type',
    sv: 'Logotypen måste vara en bildfil av tillåten typ',
    da: 'Logoet skal være en billedfil af en tilladt type',
    fi: 'Logon on oltava sallitun tyyppinen kuvatiedosto',
  },
  faviconWrongType: {
    en: 'The favicon must be an image file of an allowed type',
    no: 'Favicon må være en bildefil av riktig type',
    sv: 'Favicon måste vara en bildfil av tillåten typ',
    da: 'Favicon skal være en billedfil af en tilladt type',
    fi: 'Faviconin on oltava sallitun tyyppinen kuvatiedosto',
  },
  emailLogoWrongType: {
    en: 'The e-mail logo must be an image file of an allowed type',
    no: 'E-postlogoen må være en bildefil av riktig type',
    sv: 'E-postlogotypen måste vara en bildfil av tillåten typ',
    da: 'E-mail-logoet skal være en billedfil af en tilladt type',
    fi: 'Sähköpostilogon on oltava sallitun tyyppinen kuvatiedosto',
  },
  invalidImage: {
    en: 'Invalid image',
    no: 'Ugyldig bilde',
    sv: 'Ogiltig bild',
    da: 'Ugyldigt billede',
    fi: 'Virheellinen kuva',
  },
  unknownWebhook: {
    en: 'Unknown webhook source',
    no: 'Ukjent webhook-kilde',
    sv: 'Okänd webhook-källa',
    da: 'Ukendt webhook-kilde',
    fi: 'Tuntematon webhook-lähde',
  },
  plexServerChosen: {
    en: 'Plex server selected: {name}',
    no: 'Valgt Plex-server: {name}',
    sv: 'Vald Plex-server: {name}',
    da: 'Valgt Plex-server: {name}',
    fi: 'Valittu Plex-palvelin: {name}',
  },
  ntfyTestTitle: {
    en: 'Guiderr test notification',
    no: 'Guiderr testvarsel',
    sv: 'Guiderr testavisering',
    da: 'Guiderr testnotifikation',
    fi: 'Guiderr-testi-ilmoitus',
  },
  ntfyTestBody: {
    en: 'Push notifications from Guiderr to Android/ntfy are working.',
    no: 'Pushvarsling fra Guiderr til Android/ntfy fungerer.',
    sv: 'Pushaviseringar från Guiderr till Android/ntfy fungerar.',
    da: 'Pushnotifikationer fra Guiderr til Android/ntfy virker.',
    fi: 'Push-ilmoitukset Guiderrista Androidiin/ntfy:hin toimivat.',
  },
  unknownError: {
    en: 'Unknown error',
    no: 'Ukjent feil',
    sv: 'Okänt fel',
    da: 'Ukendt fejl',
    fi: 'Tuntematon virhe',
  },
  invalidWebhookSecret: {
    en: 'Invalid webhook secret',
    no: 'Ugyldig webhook-hemmelighet',
    sv: 'Ogiltig webhook-hemlighet',
    da: 'Ugyldig webhook-hemmelighed',
    fi: 'Virheellinen webhook-salaisuus',
  },

  // --- Connection tests (Plex, TMDB, Sonarr, Radarr) ---
  connectedTo: {
    en: 'Connected to {name}',
    no: 'Tilkoblet {name}',
    sv: 'Ansluten till {name}',
    da: 'Forbundet til {name}',
    fi: 'Yhdistetty: {name}',
  },
  connectionError: {
    en: 'Connection error',
    no: 'Tilkoblingsfeil',
    sv: 'Anslutningsfel',
    da: 'Forbindelsesfejl',
    fi: 'Yhteysvirhe',
  },
  urlMissing: {
    en: 'URL is missing',
    no: 'URL mangler',
    sv: 'URL saknas',
    da: 'URL mangler',
    fi: 'URL puuttuu',
  },
  apiKeyMissing: {
    en: 'API key is missing',
    no: 'API-nøkkel mangler',
    sv: 'API-nyckel saknas',
    da: 'API-nøgle mangler',
    fi: 'API-avain puuttuu',
  },
  wrongApiKey: {
    en: 'Wrong API key (HTTP 401)',
    no: 'Feil API-nøkkel (HTTP 401)',
    sv: 'Fel API-nyckel (HTTP 401)',
    da: 'Forkert API-nøgle (HTTP 401)',
    fi: 'Väärä API-avain (HTTP 401)',
  },
  wrongApp: {
    en: 'This is {actual}, not {expected}',
    no: 'Dette er {actual}, ikke {expected}',
    sv: 'Det här är {actual}, inte {expected}',
    da: 'Dette er {actual}, ikke {expected}',
    fi: 'Tämä on {actual}, ei {expected}',
  },
  tmdbKeyMissing: {
    en: 'TMDB API key is missing',
    no: 'TMDB API-nøkkel mangler',
    sv: 'TMDB API-nyckel saknas',
    da: 'TMDB API-nøgle mangler',
    fi: 'TMDB:n API-avain puuttuu',
  },
  tmdbWrongKey: {
    en: 'Wrong TMDB API key (HTTP 401)',
    no: 'Feil TMDB API-nøkkel (HTTP 401)',
    sv: 'Fel TMDB API-nyckel (HTTP 401)',
    da: 'Forkert TMDB API-nøgle (HTTP 401)',
    fi: 'Väärä TMDB:n API-avain (HTTP 401)',
  },
  tmdbHttp: {
    en: 'TMDB answered HTTP {status} for {path}',
    no: 'TMDB svarte HTTP {status} for {path}',
    sv: 'TMDB svarade HTTP {status} för {path}',
    da: 'TMDB svarede HTTP {status} for {path}',
    fi: 'TMDB vastasi HTTP {status} osoitteelle {path}',
  },
  traktWrongKey: {
    en: 'Trakt did not accept the Client ID',
    no: 'Trakt godtok ikke Client ID-en',
    sv: 'Trakt godtog inte Client ID:t',
    da: 'Trakt godtog ikke Client ID’et',
    fi: 'Trakt ei hyväksynyt Client ID:tä',
  },
  traktHttp: {
    en: 'Trakt answered HTTP {status} for {path}',
    no: 'Trakt svarte HTTP {status} for {path}',
    sv: 'Trakt svarade HTTP {status} för {path}',
    da: 'Trakt svarede HTTP {status} for {path}',
    fi: 'Trakt vastasi HTTP {status} osoitteelle {path}',
  },
  folderGone: {
    en: 'The folder {folder} no longer exists in {service}',
    no: 'Mappen {folder} finnes ikke lenger i {service}',
    sv: 'Mappen {folder} finns inte längre i {service}',
    da: 'Mappen {folder} findes ikke længere i {service}',
    fi: 'Kansiota {folder} ei enää ole palvelussa {service}',
  },
  profileGone: {
    en: 'The quality profile no longer exists in {service}',
    no: 'Kvalitetsprofilen finnes ikke lenger i {service}',
    sv: 'Kvalitetsprofilen finns inte längre i {service}',
    da: 'Kvalitetsprofilen findes ikke længere i {service}',
    fi: 'Laatuprofiilia ei enää ole palvelussa {service}',
  },
  tagGone: {
    en: 'A selected tag no longer exists in {service}',
    no: 'En valgt tagg finnes ikke lenger i {service}',
    sv: 'En vald tagg finns inte längre i {service}',
    da: 'Et valgt tag findes ikke længere i {service}',
    fi: 'Valittua tunnistetta ei enää ole palvelussa {service}',
  },
  noProfile: {
    en: 'No quality profile found on the server',
    no: 'Fant ingen kvalitetsprofil på serveren',
    sv: 'Ingen kvalitetsprofil hittades på servern',
    da: 'Ingen kvalitetsprofil fundet på serveren',
    fi: 'Palvelimelta ei löytynyt laatuprofiilia',
  },
  noRootFolder: {
    en: 'No root folder found on the server',
    no: 'Fant ingen rotmappe på serveren',
    sv: 'Ingen rotmapp hittades på servern',
    da: 'Ingen rodmappe fundet på serveren',
    fi: 'Palvelimelta ei löytynyt juurikansiota',
  },
  seriesNotInSonarr: {
    en: 'Series not found in Sonarr (TVDB {id})',
    no: 'Fant ikke serien i Sonarr (TVDB {id})',
    sv: 'Serien hittades inte i Sonarr (TVDB {id})',
    da: 'Serien blev ikke fundet i Sonarr (TVDB {id})',
    fi: 'Sarjaa ei löytynyt Sonarrista (TVDB {id})',
  },

  // --- E-mail ---
  gmailAddressMissing: {
    en: 'Gmail address is missing',
    no: 'Gmail-adresse mangler',
    sv: 'Gmail-adress saknas',
    da: 'Gmail-adresse mangler',
    fi: 'Gmail-osoite puuttuu',
  },
  appPasswordMissing: {
    en: 'App password is missing',
    no: 'App-passord mangler',
    sv: 'Applösenord saknas',
    da: 'App-adgangskode mangler',
    fi: 'Sovellussalasana puuttuu',
  },
  smtpServerMissing: {
    en: 'SMTP server is missing',
    no: 'SMTP-server mangler',
    sv: 'SMTP-server saknas',
    da: 'SMTP-server mangler',
    fi: 'SMTP-palvelin puuttuu',
  },
  senderMissing: {
    en: 'Sender address is missing',
    no: 'Avsenderadresse mangler',
    sv: 'Avsändaradress saknas',
    da: 'Afsenderadresse mangler',
    fi: 'Lähettäjän osoite puuttuu',
  },
  gmailRejected: {
    en: 'Gmail rejected the sign-in. Use an app password (requires 2-step verification), not your normal password.',
    no: 'Gmail avviste innloggingen. Bruk et app-passord (krever totrinnsbekreftelse), ikke det vanlige passordet.',
    sv: 'Gmail nekade inloggningen. Använd ett applösenord (kräver tvåstegsverifiering), inte ditt vanliga lösenord.',
    da: 'Gmail afviste login. Brug en app-adgangskode (kræver totrinsbekræftelse), ikke din normale adgangskode.',
    fi: 'Gmail hylkäsi kirjautumisen. Käytä sovellussalasanaa (vaatii kaksivaiheisen vahvistuksen), älä tavallista salasanaa.',
  },
  smtpLoginRejected: {
    en: 'The SMTP server rejected the sign-in: {message}',
    no: 'Innlogging avvist av SMTP-serveren: {message}',
    sv: 'SMTP-servern nekade inloggningen: {message}',
    da: 'SMTP-serveren afviste login: {message}',
    fi: 'SMTP-palvelin hylkäsi kirjautumisen: {message}',
  },
  smtpUnreachable: {
    en: 'Cannot reach the SMTP server: {message}',
    no: 'Får ikke kontakt med SMTP-serveren: {message}',
    sv: 'Får inte kontakt med SMTP-servern: {message}',
    da: 'Kan ikke få forbindelse til SMTP-serveren: {message}',
    fi: 'SMTP-palvelimeen ei saada yhteyttä: {message}',
  },
  smtpWrongSecurity: {
    en: 'Wrong security setting for the port (try SSL/TLS for port 465 and STARTTLS for 587).',
    no: 'Feil sikkerhetsvalg for porten (prøv SSL/TLS for port 465 og STARTTLS for 587).',
    sv: 'Fel säkerhetsval för porten (prova SSL/TLS för port 465 och STARTTLS för 587).',
    da: 'Forkert sikkerhedsvalg for porten (prøv SSL/TLS til port 465 og STARTTLS til 587).',
    fi: 'Väärä suojausasetus portille (kokeile SSL/TLS porttiin 465 ja STARTTLS porttiin 587).',
  },
  noRecipient: {
    en: 'No recipient',
    no: 'Ingen mottaker',
    sv: 'Ingen mottagare',
    da: 'Ingen modtager',
    fi: 'Ei vastaanottajaa',
  },
  invalidRecipient: {
    en: 'Enter a valid recipient address',
    no: 'Skriv inn en gyldig mottakeradresse',
    sv: 'Ange en giltig mottagaradress',
    da: 'Skriv en gyldig modtageradresse',
    fi: 'Anna kelvollinen vastaanottajan osoite',
  },
  testEmailSubject: {
    en: 'Test e-mail from {app}',
    no: 'Testepost fra {app}',
    sv: 'Testmejl från {app}',
    da: 'Test-e-mail fra {app}',
    fi: 'Testiviesti palvelusta {app}',
  },
  testEmailText: {
    en: 'This is a test of the e-mail settings in {app}.\n\nIf you can read this, everything is ready.',
    no: 'Dette er en test av e-postinnstillingene i {app}.\n\nFungerer dette, er alt klart.',
    sv: 'Det här är ett test av e-postinställningarna i {app}.\n\nKan du läsa det här är allt klart.',
    da: 'Dette er en test af e-mail-indstillingerne i {app}.\n\nKan du læse dette, er alt klar.',
    fi: 'Tämä on testi palvelun {app} sähköpostiasetuksista.\n\nJos näet tämän, kaikki on valmista.',
  },
  testEmailSent: {
    en: 'Test e-mail sent to {to}.',
    no: 'Testepost sendt til {to}.',
    sv: 'Testmejl skickat till {to}.',
    da: 'Test-e-mail sendt til {to}.',
    fi: 'Testiviesti lähetetty osoitteeseen {to}.',
  },
  testEmailNotEnabled: {
    en: ' Note: wish notifications are not sent until “Send e-mail” is ticked and the settings are saved.',
    no: ' Merk: varsler om ønsker sendes ikke før «Send e-post» er huket av og innstillingene er lagret.',
    sv: ' Obs: aviseringar om önskemål skickas inte förrän ”Skicka e-post” är ikryssat och inställningarna sparade.',
    da: ' Bemærk: notifikationer om ønsker sendes ikke, før »Send e-mail« er slået til, og indstillingerne er gemt.',
    fi: ' Huom: toiveilmoituksia ei lähetetä ennen kuin ”Lähetä sähköpostia” on valittu ja asetukset tallennettu.',
  },

  // --- System log ---
  logRequested: {
    en: '{user} wished for "{title}".',
    no: '{user} ønsket "{title}".',
    sv: '{user} önskade "{title}".',
    da: '{user} ønskede "{title}".',
    fi: '{user} toivoi nimikettä "{title}".',
  },
  logSettingsUpdated: {
    en: 'System settings updated (language {lang}, guide {days} days).',
    no: 'Systeminnstillinger oppdatert (språk {lang}, guide {days} dager).',
    sv: 'Systeminställningar uppdaterade (språk {lang}, guide {days} dagar).',
    da: 'Systemindstillinger opdateret (sprog {lang}, guide {days} dage).',
    fi: 'Järjestelmäasetukset päivitetty (kieli {lang}, opas {days} päivää).',
  },
  logConnectionTest: {
    en: 'Connection test {service}: {message}',
    no: 'Tilkoblingstest {service}: {message}',
    sv: 'Anslutningstest {service}: {message}',
    da: 'Forbindelsestest {service}: {message}',
    fi: 'Yhteystesti {service}: {message}',
  },
  logConnectionTestUnsaved: {
    en: 'Connection test {service} (not saved): {message}',
    no: 'Tilkoblingstest {service} (ikke lagret): {message}',
    sv: 'Anslutningstest {service} (inte sparad): {message}',
    da: 'Forbindelsestest {service} (ikke gemt): {message}',
    fi: 'Yhteystesti {service} (ei tallennettu): {message}',
  },
  logArrAdded: {
    en: '"{title}" added to {service} and search started.',
    no: '"{title}" lagt til i {service} og søk startet.',
    sv: '"{title}" tillagd i {service} och sökning startad.',
    da: '"{title}" tilføjet til {service}, og søgning startet.',
    fi: '"{title}" lisätty palveluun {service} ja haku aloitettu.',
  },
  logArrAddFailed: {
    en: 'Could not add "{title}" to {service}: {message}',
    no: 'Kunne ikke legge til "{title}" i {service}: {message}',
    sv: 'Kunde inte lägga till "{title}" i {service}: {message}',
    da: 'Kunne ikke tilføje "{title}" til {service}: {message}',
    fi: 'Nimikettä "{title}" ei voitu lisätä palveluun {service}: {message}',
  },
  logEmailSettingsSaved: {
    en: 'E-mail settings saved ({state}, {provider}).',
    no: 'E-postinnstillinger lagret ({state}, {provider}).',
    sv: 'E-postinställningar sparade ({state}, {provider}).',
    da: 'E-mail-indstillinger gemt ({state}, {provider}).',
    fi: 'Sähköpostiasetukset tallennettu ({state}, {provider}).',
  },
  on: { en: 'on', no: 'på', sv: 'på', da: 'til', fi: 'päällä' },
  off: { en: 'off', no: 'av', sv: 'av', da: 'fra', fi: 'pois' },
  logTestEmailFailed: {
    en: 'Test e-mail failed: {message}',
    no: 'Testepost feilet: {message}',
    sv: 'Testmejlet misslyckades: {message}',
    da: 'Test-e-mail mislykkedes: {message}',
    fi: 'Testiviesti epäonnistui: {message}',
  },
  logEmailTemplateOff: {
    en: 'E-mail “{label}” was not sent: the template is switched off ({title}).',
    no: 'E-post «{label}» ble ikke sendt: malen er slått av ({title}).',
    sv: 'E-post ”{label}” skickades inte: mallen är avstängd ({title}).',
    da: 'E-mail »{label}« blev ikke sendt: skabelonen er slået fra ({title}).',
    fi: 'Sähköpostia ”{label}” ei lähetetty: pohja on pois päältä ({title}).',
  },
  logEmailDisabled: {
    en: 'E-mail “{label}” was not sent: “Send e-mail” is switched off in Admin → E-mail ({title}).',
    no: 'E-post «{label}» ble ikke sendt: «Send e-post» er slått av i Adminpanel → E-post ({title}).',
    sv: 'E-post ”{label}” skickades inte: ”Skicka e-post” är avstängt i Adminpanel → E-post ({title}).',
    da: 'E-mail »{label}« blev ikke sendt: »Send e-mail« er slået fra i Adminpanel → E-mail ({title}).',
    fi: 'Sähköpostia ”{label}” ei lähetetty: ”Lähetä sähköpostia” on pois päältä kohdassa Hallinta → Sähköposti ({title}).',
  },
  logEmailNoAddress: {
    en: 'No e-mail address for “{label}” ({title}); e-mail not sent.',
    no: 'Ingen e-postadresse for «{label}» ({title}); e-post ikke sendt.',
    sv: 'Ingen e-postadress för ”{label}” ({title}); e-post skickades inte.',
    da: 'Ingen e-mailadresse til »{label}« ({title}); e-mail ikke sendt.',
    fi: 'Ei sähköpostiosoitetta kohteelle ”{label}” ({title}); viestiä ei lähetetty.',
  },
  logEmailSent: {
    en: 'E-mail “{label}” sent to {to} ({title}).',
    no: 'E-post «{label}» sendt til {to} ({title}).',
    sv: 'E-post ”{label}” skickad till {to} ({title}).',
    da: 'E-mail »{label}« sendt til {to} ({title}).',
    fi: 'Sähköposti ”{label}” lähetetty osoitteeseen {to} ({title}).',
  },
  logEmailFailed: {
    en: 'E-mail “{label}” failed: {message}',
    no: 'E-post «{label}» feilet: {message}',
    sv: 'E-post ”{label}” misslyckades: {message}',
    da: 'E-mail »{label}« mislykkedes: {message}',
    fi: 'Sähköposti ”{label}” epäonnistui: {message}',
  },
  logDownloaded: {
    en: '"{title}" has been downloaded and marked as available.',
    no: '"{title}" er lastet ned og markert som tilgjengelig.',
    sv: '"{title}" har laddats ner och markerats som tillgänglig.',
    da: '"{title}" er downloadet og markeret som tilgængelig.',
    fi: '"{title}" on ladattu ja merkitty saatavilla olevaksi.',
  },
  chooseSeason: {
    en: 'Choose at least one season.',
    no: 'Velg minst én sesong.',
    sv: 'Välj minst en säsong.',
    da: 'Vælg mindst én sæson.',
    fi: 'Valitse vähintään yksi tuotantokausi.',
  },
  seerrNoUsersChosen: {
    en: 'Choose at least one user to import.',
    no: 'Velg minst én bruker å importere.',
    sv: 'Välj minst en användare att importera.',
    da: 'Vælg mindst én bruger at importere.',
    fi: 'Valitse vähintään yksi tuotava käyttäjä.',
  },
  logSeerrImport: {
    en: 'Import from Seerr: {created} new users, {linked} existing, {requests} wishes imported, {skipped} skipped.',
    no: 'Import fra Seerr: {created} nye brukere, {linked} eksisterende, {requests} ønsker importert, {skipped} hoppet over.',
    sv: 'Import från Seerr: {created} nya användare, {linked} befintliga, {requests} önskemål importerade, {skipped} överhoppade.',
    da: 'Import fra Seerr: {created} nye brugere, {linked} eksisterende, {requests} ønsker importeret, {skipped} sprunget over.',
    fi: 'Tuonti Seerristä: {created} uutta käyttäjää, {linked} olemassa olevaa, {requests} toivetta tuotu, {skipped} ohitettu.',
  },
  logSync: {
    en: 'Sync: {sources} OK, {count} wishes updated.',
    no: 'Synkronisering: {sources} OK, {count} ønsker oppdatert.',
    sv: 'Synkronisering: {sources} OK, {count} önskemål uppdaterade.',
    da: 'Synkronisering: {sources} OK, {count} ønsker opdateret.',
    fi: 'Synkronointi: {sources} OK, {count} toivetta päivitetty.',
  },
  noServices: {
    en: 'no services',
    no: 'ingen tjenester',
    sv: 'inga tjänster',
    da: 'ingen tjenester',
    fi: 'ei palveluita',
  },
} satisfies Record<string, Texts>;

export type MessageKey = keyof typeof MESSAGES;

export function tr(lang: LanguageCode, key: MessageKey, vars: Record<string, string | number> = {}): string {
  const text: string = MESSAGES[key][lang] ?? MESSAGES[key].en;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

const LANGS: LanguageCode[] = ['no', 'sv', 'da', 'fi', 'en'];

/** The system language: used for logs, e-mails and messages that are not a reply to someone. */
export function systemLang(db: StoredDatabase): LanguageCode {
  return db.settings.defaultLanguage;
}

/** A message in the system language, for code that has no database at hand (the store is cached). */
export function trSystem(key: MessageKey, vars: Record<string, string | number> = {}): string {
  return tr(systemLang(loadStore()), key, vars);
}

/** The language of the person making the request: the app's x-language header, else the system language. */
export function requestLang(req: Request, db: StoredDatabase): LanguageCode {
  const header = String(req.header('x-language') || req.query.lang || '') as LanguageCode;
  return LANGS.includes(header) ? header : systemLang(db);
}
