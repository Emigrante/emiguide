import type { LanguageCode } from '../types';

/**
 * Texts for the admin panel (Admin view and e-mail settings). Merged into TranslationDict, so they are
 * used as t.adminXxx / t.emailXxx like every other text. {name} is filled in with fill();
 * **text** is shown in bold and {placeholders} can hold elements (see RichText).
 */
export interface AdminTranslationDict {
  adminConfigSaved: string;
  adminPaletteFromLogo: string;
  adminBrandingReset: string;
  adminSyncDone: string;
  adminStackTitle: string;
  adminStackSteps: string;
  adminStatusConfigured: string;
  adminStatusWaiting: string;
  adminNotTested: string;
  adminServerUrl: string;
  adminPastePlexToken: string;
  adminMachineIdPlaceholder: string;
  adminClientIdLabel: string;
  adminClientIdPlaceholder: string;
  adminNewId: string;
  adminDiscoveredServers: string;
  adminServerOwned: string;
  adminServerShared: string;
  adminServerSelectedToast: string;
  adminSelected: string;
  adminSelectThis: string;
  adminConnLocal: string;
  adminConnRemote: string;
  adminConnRelay: string;
  adminFetchMyServers: string;
  adminPasteTmdbKey: string;
  traktHelp: string;
  adminPasteTraktKey: string;
  adminSonarrTitle: string;
  adminRadarrTitle: string;
  adminDockerInstall: string;
  adminOwnerLinked: string;
  adminNotLocked: string;
  adminDockerInfo: string;
  adminTestFreshStart: string;
  adminConfirmReset: string;
  adminDefaultAccess: string;
  adminQuotaPeriodHelp: string;
  adminBrandingSaved: string;
  adminServerNameSaved: string;
  adminFrontPageText: string;
  adminLivePreview: string;
  adminSwatchPrimary: string;
  adminSwatchPrimaryHover: string;
  adminSwatchAccent: string;
  adminSwatchContrast: string;
  adminFaviconDesc: string;
  adminFaviconSaved: string;
  adminFaviconRemoved: string;
  adminEmailLogoTitle: string;
  adminEmailLogoDesc: string;
  adminEmailLogoSaved: string;
  adminEmailLogoRemoved: string;
  adminWebhookEndpoints: string;
  adminWebhookHelp: string;
  adminWebhookSecretWord: string;
  adminWebhookSecretPlaceholder: string;
  adminPushOnApproved: string;
  adminPushOnAvailable: string;
  adminEnableFcm: string;
  adminPasteFcmKey: string;
  adminTestPush: string;
  adminUsersHelp: string;
  adminNoUsers: string;
  seerrTitle: string;
  seerrDesc: string;
  seerrUrl: string;
  seerrApiKey: string;
  seerrApiKeyPlaceholder: string;
  seerrFetchUsers: string;
  seerrSelectAll: string;
  seerrRequests: string;
  seerrAlreadyImported: string;
  seerrExisting: string;
  seerrNew: string;
  seerrNotPlex: string;
  seerrImportSelected: string;
  seerrImporting: string;
  seerrDone: string;
  seerrNoUsers: string;
  seerrNote: string;
  seerrFoundAt: string;
  updateTitle: string;
  updateCurrent: string;
  updateAvailable: string;
  updateNewest: string;
  updateCheckedAt: string;
  updateCheckNow: string;
  updateCheckOff: string;
  updateCheckFailed: string;
  updateWhatsNew: string;
  updateDockerIntro: string;
  updateDockerScript: string;
  updateDockerGui: string;
  updateCopy: string;
  updateCopied: string;
  updateNowIntro: string;
  updateNow: string;
  updateManualIntro: string;
  updateRestartHint: string;
  updateBlockedDisabled: string;
  updateBlockedNoGit: string;
  updateBlockedDevelopment: string;
  updateBlockedReadOnly: string;
  updateBlockedBranch: string;
  updateBlockedLocalChanges: string;
  updateStepFetch: string;
  updateStepInstall: string;
  updateStepBuild: string;
  updateStepRestart: string;
  updateStepRollback: string;
  updateWaitingRestart: string;
  updateFailed: string;
  updateBannerText: string;
  updateBannerAction: string;
  updateBannerDockerAction: string;
  updateBannerDismiss: string;
  repairTitle: string;
  repairDesc: string;
  repairScan: string;
  repairNone: string;
  repairSeasons: string;
  repairWishedBy: string;
  repairSelected: string;
  repairDone: string;
  repairFailed: string;
  adminNoEmail: string;
  adminServerAccess: string;
  adminMovieQuota: string;
  adminSeriesQuota: string;
  adminQuotaUsed: string;
  adminCanRequest: string;
  adminPermSeries: string;
  adminPermSeries4k: string;
  adminPermMovies: string;
  adminPermMovies4k: string;
  adminFileTooLarge: string;
  adminUploadFailed: string;
  adminNone: string;
  adminReplaceImage: string;
  adminUpload: string;
  adminRemove: string;
  adminSaveFailed: string;
  adminWatermarkTitle: string;
  adminWatermarkDesc: string;
  adminShowWatermark: string;
  adminStrength: string;
  adminBuilt: string;
  adminRunningFromSource: string;
  // E-mail settings
  emailSaved: string;
  emailOffWarning: string;
  emailUnsaved: string;
  emailServerTitle: string;
  emailServerDesc: string;
  emailSend: string;
  emailOwnSmtp: string;
  emailGmailAddress: string;
  emailAppPassword: string;
  emailKeepBlank: string;
  emailGmailHelp: string;
  emailSmtpServer: string;
  emailPort: string;
  emailSecurity: string;
  emailSecurityNone: string;
  emailUsername: string;
  emailUsernamePlaceholder: string;
  emailPassword: string;
  emailFromName: string;
  emailFromAddress: string;
  emailFromAddressGmailNote: string;
  emailAdminRecipients: string;
  emailAdminRecipientsPlaceholder: string;
  emailPublicUrl: string;
  emailUseThis: string;
  emailSendTestTo: string;
  emailSendTestToPlaceholder: string;
  emailSendTest: string;
  emailSaveSettings: string;
  emailSendThis: string;
  emailSubject: string;
  emailBody: string;
  emailPreview: string;
  emailResetDefault: string;
  emailSendTemplateTest: string;
  emailSaveTemplates: string;
  emailMacros: string;
  emailMacrosHelp: string;
  emailConditionalTitle: string;
  emailConditionalIfHelp: string;
  emailConditionalIfNotHelp: string;
}

export const ADMIN_TRANSLATIONS: Record<LanguageCode, AdminTranslationDict> = {
  en: {
    adminConfigSaved: 'Configuration saved and encrypted on the server.',
    adminPaletteFromLogo: 'Colour palette taken from {file} ({color})',
    adminBrandingReset: 'Default branding restored.',
    adminSyncDone: 'Sync finished.',
    adminStackTitle: 'Connect your own media stack',
    adminStackSteps: '1. Choose a Plex server · 2. Add a TMDB key · 3. Add Sonarr/Radarr (and 4K if you have it) · 4. Click',
    adminStatusConfigured: 'Configured',
    adminStatusWaiting: 'Waiting',
    adminNotTested: 'Not tested',
    adminServerUrl: 'Server URL',
    adminPastePlexToken: 'Paste Plex token',
    adminMachineIdPlaceholder: 'Optional server ID',
    adminClientIdLabel: 'PLEX_CLIENT_ID (generated for each Docker installation)',
    adminClientIdPlaceholder: 'Generated automatically at start-up',
    adminNewId: 'New ID',
    adminDiscoveredServers: 'Plex servers found on the signed-in account ({count})',
    adminServerOwned: 'Owner',
    adminServerShared: 'Shared',
    adminServerSelectedToast: 'Plex server selected: "{name}" ({uri})',
    adminSelected: 'Selected',
    adminSelectThis: 'Use this one',
    adminConnLocal: '[Local LAN]',
    adminConnRemote: '[Remote]',
    adminConnRelay: '[Relay]',
    adminFetchMyServers: 'Fetch my Plex servers',
    adminPasteTmdbKey: 'Paste TMDB API key',
    traktHelp: 'Optional. Adds the lists "Most watched" and "Most downloaded" (what Trakt users watched and added to their collections this week) to Add a wish. Create a free API app at trakt.tv → Settings → Your API Apps (Redirect URI: urn:ietf:wg:oauth:2.0:oob) and paste its Client ID.',
    adminPasteTraktKey: 'Paste Trakt Client ID',
    adminSonarrTitle: 'Sonarr (TV series)',
    adminRadarrTitle: 'Radarr (Movies)',
    adminDockerInstall: 'Universal Docker installation',
    adminOwnerLinked: 'Owner linked via Plex OAuth',
    adminNotLocked: 'Not locked (the first Plex sign-in becomes admin)',
    adminDockerInfo:
      'Each instance creates its own encryption key and Client ID at start-up, so anyone can deploy it in Docker and connect their own Plex server.',
    adminTestFreshStart: 'Test a fresh Docker start',
    adminConfirmReset: 'Confirm reset',
    adminDefaultAccess: 'Default access for new users',
    adminQuotaPeriodHelp:
      'The quota applies per calendar period (day, week from Monday, month or year), and declined wishes do not count.',
    adminBrandingSaved: 'Branding and server name saved ("{heading}").',
    adminServerNameSaved: 'Server name saved: "{heading}"',
    adminFrontPageText: 'Front page heading:',
    adminLivePreview: 'Live UI preview (Web + Android Material 3)',
    adminSwatchPrimary: 'Primary',
    adminSwatchPrimaryHover: 'Primary hover',
    adminSwatchAccent: 'Accent',
    adminSwatchContrast: 'Contrast text',
    adminFaviconDesc: 'The icon in the browser tab. Upload .ico, .png or .svg, preferably square (32×32 or larger).',
    adminFaviconSaved: 'Favicon saved.',
    adminFaviconRemoved: 'Favicon removed.',
    adminEmailLogoTitle: 'Logo in e-mails',
    adminEmailLogoDesc:
      'Used by the <logo> macro in the e-mail templates. PNG, JPG or GIF (mail programs do not show SVG). Without its own e-mail logo, the main logo is used unless it is SVG.',
    adminEmailLogoSaved: 'E-mail logo saved.',
    adminEmailLogoRemoved: 'E-mail logo removed.',
    adminWebhookEndpoints: 'Webhook endpoints',
    adminWebhookHelp:
      'Add these URLs in Sonarr, Radarr and Plex (Sonarr/Radarr: Settings → Connect → Webhook). The webhook secret is required: send it as the header {header} or add {query} to the URL.',
    adminWebhookSecretWord: 'secret',
    adminWebhookSecretPlaceholder: 'New webhook secret (optional)',
    adminPushOnApproved: 'Send a push notification when a wish is approved',
    adminPushOnAvailable: 'Send a push notification when a movie/series becomes available in Plex',
    adminEnableFcm: 'Enable optional Firebase Cloud Messaging (FCM)',
    adminPasteFcmKey: 'Paste FCM key',
    adminTestPush: 'Test push (ntfy)',
    adminUsersHelp: 'Changes are saved right away. New users get the defaults from the {tab} tab.',
    adminNoUsers: 'No users yet.',
    seerrTitle: 'Import from Seerr',
    seerrDesc: 'Bring users and the requests they made earlier over from Overseerr, Jellyseerr or Seerr, so they can see what they have wished for. Find the API key in Seerr under **Settings → General**. Nothing about Seerr is saved.',
    seerrUrl: 'Seerr address',
    seerrApiKey: 'API key',
    seerrApiKeyPlaceholder: 'Paste the API key from Seerr',
    seerrFetchUsers: 'Fetch users',
    seerrSelectAll: 'Select all',
    seerrRequests: '{count} requests',
    seerrAlreadyImported: '{count} already imported',
    seerrExisting: 'Exists here as {name}',
    seerrNew: 'New user',
    seerrNotPlex: 'Not a Plex account – cannot sign in here',
    seerrImportSelected: 'Import selected ({count})',
    seerrImporting: 'Importing … this can take a minute with many requests.',
    seerrDone: 'Done: {created} new users, {linked} existing, {requests} wishes imported, {skipped} skipped.',
    seerrNoUsers: 'No users found in Seerr.',
    seerrNote: 'Imported wishes keep their status and date and do not count towards the quota. New users get the defaults from the {tab} tab. Running the import again only adds what is new.',
    seerrFoundAt: 'Found Seerr at {address} and used that. The address you typed does not reach Seerr from where Guiderr runs.',
    updateTitle: 'Updates',
    updateCurrent: 'You run Guiderr {current}.',
    updateAvailable: '**Guiderr {latest}** is out. You run {current}.',
    updateNewest: 'You run the newest version ({current}).',
    updateCheckedAt: 'Last checked {time}',
    updateCheckNow: 'Check for updates',
    updateCheckOff: 'Checking for new versions is turned off (GUIDERR_UPDATE_CHECK=false).',
    updateCheckFailed: 'Could not check for new versions: {error}',
    updateWhatsNew: 'What is new',
    updateDockerIntro: 'Guiderr runs in Docker, so the container must be updated. In the folder with docker-compose.yml:',
    updateDockerScript: 'Installed with the install script:',
    updateDockerGui: 'Portainer, Unraid or Synology: pull the image ghcr.io/emigrante/guiderr:latest again and recreate the container. Your data is kept.',
    updateCopy: 'Copy',
    updateCopied: 'Copied',
    updateNowIntro: 'Guiderr fetches the new version, builds it and restarts. It takes a few minutes, and the page is gone for a moment while it restarts. Your data is kept.',
    updateNow: 'Update to {version}',
    updateManualIntro: 'Update by hand in the Guiderr folder:',
    updateRestartHint: 'Then restart Guiderr, e.g. with sudo systemctl restart guiderr.',
    updateBlockedDisabled: 'Updating from here is turned off (GUIDERR_SELF_UPDATE=false).',
    updateBlockedNoGit: 'This installation is not a git clone (or git is missing), so it cannot update itself. Install with the install script or git clone to update from here next time.',
    updateBlockedDevelopment: 'Guiderr runs in development mode (NODE_ENV is not production), so it is not updated from here.',
    updateBlockedReadOnly: 'Guiderr cannot write to its own folder, so it cannot update itself.',
    updateBlockedBranch: 'The installation is not on the main branch, so it is not updated from here.',
    updateBlockedLocalChanges: 'Files in the installation have been changed by hand, and updating from here would overwrite them.',
    updateStepFetch: 'Fetching the new version',
    updateStepInstall: 'Installing packages',
    updateStepBuild: 'Building',
    updateStepRestart: 'Restarting',
    updateStepRollback: 'The update failed. Putting the previous version back …',
    updateWaitingRestart: 'Waiting for Guiderr to come back. The page reloads by itself.',
    updateFailed: 'The update failed. The previous version was put back and runs as before.',
    updateBannerText: '**Guiderr {latest}** is out. You run {current}.',
    updateBannerAction: 'Update',
    updateBannerDockerAction: 'How to update',
    updateBannerDismiss: 'Hide until the next version',
    repairTitle: 'Repair seasons in Sonarr',
    repairDesc: 'Series wished for with an earlier version could end up in Sonarr with every season unchecked, so nothing was downloaded. This finds wished seasons that still miss episodes and are not marked for download. Repairing marks them as monitored and starts a search. Other seasons are left as they are.',
    repairScan: 'Check Sonarr',
    repairNone: 'All wished seasons are marked for download. Nothing to repair.',
    repairSeasons: 'Seasons not marked: {list}',
    repairWishedBy: 'Wished by {users}',
    repairSelected: 'Repair selected ({count})',
    repairDone: 'Done: {seasons} seasons in {series} series are marked for download, and Sonarr is searching for them.',
    repairFailed: 'Could not repair: {titles}',
    adminNoEmail: 'No e-mail address',
    adminServerAccess: 'Server access',
    adminMovieQuota: 'Movie quota',
    adminSeriesQuota: 'Series quota',
    adminQuotaUsed: 'used {used}',
    adminCanRequest: 'Can wish for',
    adminPermSeries: 'TV series',
    adminPermSeries4k: 'TV series 4K',
    adminPermMovies: 'Movies',
    adminPermMovies4k: 'Movies 4K',
    adminFileTooLarge: 'The file is too large (max {kb} KB).',
    adminUploadFailed: 'Could not upload the file',
    adminNone: 'None',
    adminReplaceImage: 'Replace image',
    adminUpload: 'Upload',
    adminRemove: 'Remove',
    adminSaveFailed: 'Could not save',
    adminWatermarkTitle: 'Logo as watermark',
    adminWatermarkDesc: 'Shows the logo faintly in the middle of the screen on every page, including sign-in. It stays put while you scroll.',
    adminShowWatermark: 'Show watermark',
    adminStrength: 'Strength',
    adminBuilt: 'built {date}',
    adminRunningFromSource: 'running from source',
    emailSaved: 'E-mail settings saved.',
    emailOffWarning:
      'E-mail notifications are **switched off**, so no e-mails about wishes are sent. Tick **Send e-mail** and press **Save e-mail settings**. “Send test e-mail” works without this, because it uses what is in the fields.',
    emailUnsaved: 'You have unsaved changes. Notifications only use what is saved.',
    emailServerTitle: 'E-mail server (SMTP)',
    emailServerDesc:
      'Used to tell the administrator about new wishes, and to tell the person who wished when it is approved, declined or available.',
    emailSend: 'Send e-mail',
    emailOwnSmtp: 'Own SMTP server',
    emailGmailAddress: 'Gmail address',
    emailAppPassword: 'App password',
    emailKeepBlank: 'Leave empty to keep',
    emailGmailHelp:
      'Gmail needs an **app password**, not your normal password. Turn on 2-step verification for the Google account, and create an app password at {link}. The server {server} is used automatically.',
    emailSmtpServer: 'SMTP server',
    emailPort: 'Port',
    emailSecurity: 'Security',
    emailSecurityNone: 'None (25)',
    emailUsername: 'Username',
    emailUsernamePlaceholder: 'Empty if the server does not need a sign-in',
    emailPassword: 'Password',
    emailFromName: 'Sender name',
    emailFromAddress: 'Sender address',
    emailFromAddressGmailNote: '(optional, the Gmail address by default)',
    emailAdminRecipients: 'Administrator recipients (comma-separated)',
    emailAdminRecipientsPlaceholder: 'Empty = the e-mail addresses of all administrators',
    emailPublicUrl: 'Address of the portal (for links in e-mails)',
    emailUseThis: 'Use this one',
    emailSendTestTo: 'Send test to',
    emailSendTestToPlaceholder: 'Empty = your own address',
    emailSendTest: 'Send test e-mail',
    emailSaveSettings: 'Save e-mail settings',
    emailSendThis: 'Send this e-mail',
    emailSubject: 'Subject',
    emailBody: 'Content',
    emailPreview: 'Preview with example data',
    emailResetDefault: 'Reset to default',
    emailSendTemplateTest: 'Send a test of this template',
    emailSaveTemplates: 'Save templates',
    emailMacros: 'Macros',
    emailMacrosHelp: 'Click to insert where the cursor is in the subject or content.',
    emailConditionalTitle: 'Show text only when something is there',
    emailConditionalIfHelp: 'The text is only included when the macro has a value, e.g. only when more episodes are coming.',
    emailConditionalIfNotHelp: 'The opposite: included when the macro is empty.',
  },
  no: {
    adminConfigSaved: 'Konfigurasjon lagret og kryptert på server.',
    adminPaletteFromLogo: 'Fargepalett utledet automatisk fra {file} ({color})',
    adminBrandingReset: 'Standard branding gjenopprettet.',
    adminSyncDone: 'Synkronisering fullført.',
    adminStackTitle: 'Koble til din egen medie-stack',
    adminStackSteps: '1. Velg Plex-server · 2. Legg inn TMDB-nøkkel · 3. Legg inn Sonarr/Radarr (og eventuelt 4K) · 4. Klikk',
    adminStatusConfigured: 'Konfigurert',
    adminStatusWaiting: 'Venter',
    adminNotTested: 'Ikke testet',
    adminServerUrl: 'Server-URL',
    adminPastePlexToken: 'Lim inn Plex-token',
    adminMachineIdPlaceholder: 'Valgfri server-ID',
    adminClientIdLabel: 'PLEX_CLIENT_ID (auto-generert per Docker-installasjon)',
    adminClientIdPlaceholder: 'Genereres automatisk ved oppstart',
    adminNewId: 'Ny ID',
    adminDiscoveredServers: 'Oppdagede Plex-servere fra innlogget konto ({count})',
    adminServerOwned: 'Eier',
    adminServerShared: 'Delt',
    adminServerSelectedToast: 'Valgte Plex-server "{name}" ({uri})',
    adminSelected: 'Valgt',
    adminSelectThis: 'Velg denne',
    adminConnLocal: '[Lokal LAN]',
    adminConnRemote: '[Ekstern]',
    adminConnRelay: '[Relay]',
    adminFetchMyServers: 'Hent mine Plex-servere',
    adminPasteTmdbKey: 'Lim inn TMDB API-nøkkel',
    traktHelp: 'Valgfritt. Gir listene «Mest sett» og «Mest lastet ned» (det Trakt-brukere har sett og lagt til i samlingen sin denne uken) under Legg til ønske. Lag en gratis API-app på trakt.tv → Settings → Your API Apps (Redirect URI: urn:ietf:wg:oauth:2.0:oob) og lim inn Client ID-en.',
    adminPasteTraktKey: 'Lim inn Trakt Client ID',
    adminSonarrTitle: 'Sonarr (TV-serier)',
    adminRadarrTitle: 'Radarr (Filmer)',
    adminDockerInstall: 'Universell Docker-installasjon',
    adminOwnerLinked: 'Eier koblet via Plex OAuth',
    adminNotLocked: 'Ikke låst (første Plex-innlogging blir Admin)',
    adminDockerInfo:
      'Hver instans genererer egen krypteringsnøkkel og Client ID ved oppstart slik at hvem som helst kan deploye i Docker og koble til egen Plex-server.',
    adminTestFreshStart: 'Test fersk Docker-start',
    adminConfirmReset: 'Bekreft nullstilling',
    adminDefaultAccess: 'Standard tilgang for nye brukere',
    adminQuotaPeriodHelp: 'Kvoten gjelder per kalenderperiode (dag, uke fra mandag, måned eller år), og avslåtte ønsker teller ikke.',
    adminBrandingSaved: 'Branding og servernavn lagret ("{heading}").',
    adminServerNameSaved: 'Servernavn lagret: "{heading}"',
    adminFrontPageText: 'Forsidetekst:',
    adminLivePreview: 'Live UI-forhåndsvisning (Web + Android Material 3)',
    adminSwatchPrimary: 'Primær',
    adminSwatchPrimaryHover: 'Primær (hover)',
    adminSwatchAccent: 'Aksent',
    adminSwatchContrast: 'Kontrasttekst',
    adminFaviconDesc: 'Ikonet i nettleserfanen. Last opp .ico, .png eller .svg, helst kvadratisk (32×32 eller større).',
    adminFaviconSaved: 'Favicon lagret.',
    adminFaviconRemoved: 'Favicon fjernet.',
    adminEmailLogoTitle: 'Logo i e-post',
    adminEmailLogoDesc:
      'Brukes av makroen <logo> i e-postmalene. PNG, JPG eller GIF (e-postprogrammer viser ikke SVG). Uten egen e-postlogo brukes hovedlogoen, så sant den ikke er SVG.',
    adminEmailLogoSaved: 'E-postlogo lagret.',
    adminEmailLogoRemoved: 'E-postlogo fjernet.',
    adminWebhookEndpoints: 'Webhook-endepunkter',
    adminWebhookHelp:
      'Legg disse URL-ene inn i Sonarr, Radarr og Plex (Sonarr/Radarr: Settings → Connect → Webhook). Webhook Secret er påkrevd: send den som header {header} eller legg til {query} på URL-en.',
    adminWebhookSecretWord: 'hemmelighet',
    adminWebhookSecretPlaceholder: 'Ny webhook-hemmelighet (valgfri)',
    adminPushOnApproved: 'Send pushvarsel når et ønske blir godkjent',
    adminPushOnAvailable: 'Send pushvarsel når film/serie blir tilgjengelig i Plex',
    adminEnableFcm: 'Aktiver valgfri Firebase Cloud Messaging (FCM)',
    adminPasteFcmKey: 'Lim inn FCM-nøkkel',
    adminTestPush: 'Test push (ntfy)',
    adminUsersHelp: 'Endringer lagres med en gang. Nye brukere får standardverdiene fra fanen {tab}.',
    adminNoUsers: 'Ingen brukere ennå.',
    seerrTitle: 'Importer fra Seerr',
    seerrDesc: 'Hent brukere og ønskene de har sendt tidligere fra Overseerr, Jellyseerr eller Seerr, så de kan se hva de har ønsket seg. API-nøkkelen finner du i Seerr under **Settings → General**. Ingenting om Seerr lagres.',
    seerrUrl: 'Seerr-adresse',
    seerrApiKey: 'API-nøkkel',
    seerrApiKeyPlaceholder: 'Lim inn API-nøkkelen fra Seerr',
    seerrFetchUsers: 'Hent brukere',
    seerrSelectAll: 'Velg alle',
    seerrRequests: '{count} ønsker',
    seerrAlreadyImported: '{count} allerede importert',
    seerrExisting: 'Finnes her som {name}',
    seerrNew: 'Ny bruker',
    seerrNotPlex: 'Ikke en Plex-konto – kan ikke logge inn her',
    seerrImportSelected: 'Importer valgte ({count})',
    seerrImporting: 'Importerer … dette kan ta et minutt med mange ønsker.',
    seerrDone: 'Ferdig: {created} nye brukere, {linked} eksisterende, {requests} ønsker importert, {skipped} hoppet over.',
    seerrNoUsers: 'Fant ingen brukere i Seerr.',
    seerrNote: 'Importerte ønsker beholder status og dato, og teller ikke mot kvoten. Nye brukere får standardverdiene fra fanen {tab}. Kjører du importen på nytt, legges bare det nye til.',
    seerrFoundAt: 'Fant Seerr på {address} og brukte den. Adressen du skrev, når ikke Seerr fra der Guiderr kjører.',
    updateTitle: 'Oppdateringer',
    updateCurrent: 'Du kjører Guiderr {current}.',
    updateAvailable: '**Guiderr {latest}** er ute. Du kjører {current}.',
    updateNewest: 'Du har nyeste versjon ({current}).',
    updateCheckedAt: 'Sist sjekket {time}',
    updateCheckNow: 'Se etter oppdatering',
    updateCheckOff: 'Sjekk etter nye versjoner er slått av (GUIDERR_UPDATE_CHECK=false).',
    updateCheckFailed: 'Kunne ikke se etter nye versjoner: {error}',
    updateWhatsNew: 'Se hva som er nytt',
    updateDockerIntro: 'Guiderr kjører i Docker, så containeren må oppdateres. I mappen med docker-compose.yml:',
    updateDockerScript: 'Installert med installasjonsskriptet:',
    updateDockerGui: 'Portainer, Unraid eller Synology: hent imaget ghcr.io/emigrante/guiderr:latest på nytt og gjenopprett containeren. Dataene dine beholdes.',
    updateCopy: 'Kopier',
    updateCopied: 'Kopiert',
    updateNowIntro: 'Guiderr henter den nye versjonen, bygger den og starter på nytt. Det tar et par minutter, og siden er borte en liten stund mens den starter. Dataene dine beholdes.',
    updateNow: 'Oppdater til {version}',
    updateManualIntro: 'Oppdater for hånd i Guiderr-mappen:',
    updateRestartHint: 'Start deretter Guiderr på nytt, f.eks. med sudo systemctl restart guiderr.',
    updateBlockedDisabled: 'Oppdatering herfra er slått av (GUIDERR_SELF_UPDATE=false).',
    updateBlockedNoGit: 'Denne installasjonen er ikke en git-klone (eller git mangler), så den kan ikke oppdatere seg selv. Installer med installasjonsskriptet eller git clone for å kunne oppdatere herfra.',
    updateBlockedDevelopment: 'Guiderr kjører i utviklingsmodus (NODE_ENV er ikke production), så den oppdateres ikke herfra.',
    updateBlockedReadOnly: 'Guiderr kan ikke skrive til sin egen mappe, så den kan ikke oppdatere seg selv.',
    updateBlockedBranch: 'Installasjonen er ikke på main-grenen, så den oppdateres ikke herfra.',
    updateBlockedLocalChanges: 'Filer i installasjonen er endret for hånd, og en oppdatering herfra ville overskrevet dem.',
    updateStepFetch: 'Henter den nye versjonen',
    updateStepInstall: 'Installerer pakker',
    updateStepBuild: 'Bygger',
    updateStepRestart: 'Starter på nytt',
    updateStepRollback: 'Oppdateringen feilet. Setter tilbake forrige versjon …',
    updateWaitingRestart: 'Venter på at Guiderr kommer tilbake. Siden lastes inn på nytt av seg selv.',
    updateFailed: 'Oppdateringen feilet. Forrige versjon er satt tilbake og kjører som før.',
    updateBannerText: '**Guiderr {latest}** er ute. Du kjører {current}.',
    updateBannerAction: 'Oppdater',
    updateBannerDockerAction: 'Slik oppdaterer du',
    updateBannerDismiss: 'Skjul til neste versjon',
    repairTitle: 'Reparer sesonger i Sonarr',
    repairDesc: 'Serier som ble ønsket med en tidligere versjon kunne havne i Sonarr med alle sesonger avhuket, slik at ingenting ble lastet ned. Her finner du ønskede sesonger som fortsatt mangler episoder og ikke er merket for nedlasting. Reparasjonen merker dem for nedlasting og starter et søk. Andre sesonger røres ikke.',
    repairScan: 'Sjekk Sonarr',
    repairNone: 'Alle ønskede sesonger er merket for nedlasting. Ingenting å reparere.',
    repairSeasons: 'Sesonger som ikke er merket: {list}',
    repairWishedBy: 'Ønsket av {users}',
    repairSelected: 'Reparer valgte ({count})',
    repairDone: 'Ferdig: {seasons} sesonger i {series} serier er merket for nedlasting, og Sonarr søker etter dem.',
    repairFailed: 'Kunne ikke reparere: {titles}',
    adminNoEmail: 'Ingen e-postadresse',
    adminServerAccess: 'Servertilgang',
    adminMovieQuota: 'Filmkvote',
    adminSeriesQuota: 'Seriekvote',
    adminQuotaUsed: 'brukt {used}',
    adminCanRequest: 'Kan ønske',
    adminPermSeries: 'TV-serier',
    adminPermSeries4k: 'TV-serier 4K',
    adminPermMovies: 'Filmer',
    adminPermMovies4k: 'Filmer 4K',
    adminFileTooLarge: 'Filen er for stor (maks {kb} KB).',
    adminUploadFailed: 'Kunne ikke laste opp filen',
    adminNone: 'Ingen',
    adminReplaceImage: 'Bytt bilde',
    adminUpload: 'Last opp',
    adminRemove: 'Fjern',
    adminSaveFailed: 'Kunne ikke lagre',
    adminWatermarkTitle: 'Logo som vannmerke',
    adminWatermarkDesc: 'Viser logoen svakt midt på skjermen på alle sider, også innloggingen. Den står stille mens man blar.',
    adminShowWatermark: 'Vis vannmerke',
    adminStrength: 'Styrke',
    adminBuilt: 'bygget {date}',
    adminRunningFromSource: 'kjører fra kildekode',
    emailSaved: 'E-postinnstillinger lagret.',
    emailOffWarning:
      'E-postvarsler er **slått av**, så det sendes ingen e-post om ønsker. Huk av for **Send e-post** og trykk **Lagre e-postinnstillinger**. «Send testepost» virker også uten dette, fordi den bruker det som står i feltene.',
    emailUnsaved: 'Du har endringer som ikke er lagret. Varsler bruker bare det som er lagret.',
    emailServerTitle: 'E-postserver (SMTP)',
    emailServerDesc: 'Brukes til varsel om nye ønsker til administrator, og til godkjent, avslått og tilgjengelig til den som ønsket.',
    emailSend: 'Send e-post',
    emailOwnSmtp: 'Egen SMTP-server',
    emailGmailAddress: 'Gmail-adresse',
    emailAppPassword: 'App-passord',
    emailKeepBlank: 'La stå tom for å beholde',
    emailGmailHelp:
      'Gmail krever et **app-passord**, ikke det vanlige passordet. Slå på totrinnsbekreftelse på Google-kontoen, og lag et app-passord på {link}. Serveren {server} brukes automatisk.',
    emailSmtpServer: 'SMTP-server',
    emailPort: 'Port',
    emailSecurity: 'Sikkerhet',
    emailSecurityNone: 'Ingen (25)',
    emailUsername: 'Brukernavn',
    emailUsernamePlaceholder: 'Tom hvis serveren ikke krever innlogging',
    emailPassword: 'Passord',
    emailFromName: 'Avsendernavn',
    emailFromAddress: 'Avsenderadresse',
    emailFromAddressGmailNote: '(valgfri, standard er Gmail-adressen)',
    emailAdminRecipients: 'Administrator-mottakere (kommaseparert)',
    emailAdminRecipientsPlaceholder: 'Tom = e-postadressene til alle administratorer',
    emailPublicUrl: 'Adresse til portalen (for lenker i e-post)',
    emailUseThis: 'Bruk denne',
    emailSendTestTo: 'Send test til',
    emailSendTestToPlaceholder: 'Tom = din egen adresse',
    emailSendTest: 'Send testepost',
    emailSaveSettings: 'Lagre e-postinnstillinger',
    emailSendThis: 'Send denne e-posten',
    emailSubject: 'Emne',
    emailBody: 'Innhold',
    emailPreview: 'Forhåndsvisning med eksempeldata',
    emailResetDefault: 'Tilbakestill standard',
    emailSendTemplateTest: 'Send test av denne malen',
    emailSaveTemplates: 'Lagre maler',
    emailMacros: 'Makroer',
    emailMacrosHelp: 'Klikk for å sette inn der markøren står i emne eller innhold.',
    emailConditionalTitle: 'Vis tekst bare når noe finnes',
    emailConditionalIfHelp: 'Teksten tas bare med når makroen har en verdi, f.eks. bare når det kommer flere episoder.',
    emailConditionalIfNotHelp: 'Det motsatte: tas med når makroen er tom.',
  },
  sv: {
    adminConfigSaved: 'Konfigurationen sparad och krypterad på servern.',
    adminPaletteFromLogo: 'Färgpalett hämtad från {file} ({color})',
    adminBrandingReset: 'Standardutseendet återställt.',
    adminSyncDone: 'Synkroniseringen är klar.',
    adminStackTitle: 'Anslut din egen mediestack',
    adminStackSteps: '1. Välj Plex-server · 2. Lägg in TMDB-nyckel · 3. Lägg in Sonarr/Radarr (och ev. 4K) · 4. Klicka på',
    adminStatusConfigured: 'Konfigurerad',
    adminStatusWaiting: 'Väntar',
    adminNotTested: 'Inte testad',
    adminServerUrl: 'Server-URL',
    adminPastePlexToken: 'Klistra in Plex-token',
    adminMachineIdPlaceholder: 'Valfritt server-ID',
    adminClientIdLabel: 'PLEX_CLIENT_ID (skapas för varje Docker-installation)',
    adminClientIdPlaceholder: 'Skapas automatiskt vid start',
    adminNewId: 'Nytt ID',
    adminDiscoveredServers: 'Plex-servrar på det inloggade kontot ({count})',
    adminServerOwned: 'Ägare',
    adminServerShared: 'Delad',
    adminServerSelectedToast: 'Valde Plex-servern "{name}" ({uri})',
    adminSelected: 'Vald',
    adminSelectThis: 'Välj den här',
    adminConnLocal: '[Lokalt LAN]',
    adminConnRemote: '[Extern]',
    adminConnRelay: '[Relay]',
    adminFetchMyServers: 'Hämta mina Plex-servrar',
    adminPasteTmdbKey: 'Klistra in TMDB API-nyckel',
    traktHelp: 'Valfritt. Ger listorna ”Mest sedda” och ”Mest nedladdade” (det Trakt-användare har tittat på och lagt till i sin samling den här veckan) under Lägg till önskemål. Skapa en gratis API-app på trakt.tv → Settings → Your API Apps (Redirect URI: urn:ietf:wg:oauth:2.0:oob) och klistra in dess Client ID.',
    adminPasteTraktKey: 'Klistra in Trakt Client ID',
    adminSonarrTitle: 'Sonarr (TV-serier)',
    adminRadarrTitle: 'Radarr (Filmer)',
    adminDockerInstall: 'Universell Docker-installation',
    adminOwnerLinked: 'Ägare kopplad via Plex OAuth',
    adminNotLocked: 'Inte låst (första Plex-inloggningen blir admin)',
    adminDockerInfo:
      'Varje instans skapar en egen krypteringsnyckel och ett eget Client ID vid start, så att vem som helst kan köra den i Docker och ansluta sin egen Plex-server.',
    adminTestFreshStart: 'Testa en ny Docker-start',
    adminConfirmReset: 'Bekräfta återställning',
    adminDefaultAccess: 'Standardåtkomst för nya användare',
    adminQuotaPeriodHelp: 'Kvoten gäller per kalenderperiod (dag, vecka från måndag, månad eller år), och avslagna önskemål räknas inte.',
    adminBrandingSaved: 'Utseende och servernamn sparade ("{heading}").',
    adminServerNameSaved: 'Servernamnet sparat: "{heading}"',
    adminFrontPageText: 'Rubrik på startsidan:',
    adminLivePreview: 'Förhandsvisning (webb + Android Material 3)',
    adminSwatchPrimary: 'Primär',
    adminSwatchPrimaryHover: 'Primär (hover)',
    adminSwatchAccent: 'Accent',
    adminSwatchContrast: 'Kontrasttext',
    adminFaviconDesc: 'Ikonen i webbläsarfliken. Ladda upp .ico, .png eller .svg, helst kvadratisk (32×32 eller större).',
    adminFaviconSaved: 'Favicon sparad.',
    adminFaviconRemoved: 'Favicon borttagen.',
    adminEmailLogoTitle: 'Logotyp i e-post',
    adminEmailLogoDesc:
      'Används av makrot <logo> i e-postmallarna. PNG, JPG eller GIF (e-postprogram visar inte SVG). Utan egen e-postlogotyp används huvudlogotypen, om den inte är SVG.',
    adminEmailLogoSaved: 'E-postlogotypen sparad.',
    adminEmailLogoRemoved: 'E-postlogotypen borttagen.',
    adminWebhookEndpoints: 'Webhook-adresser',
    adminWebhookHelp:
      'Lägg in dessa URL:er i Sonarr, Radarr och Plex (Sonarr/Radarr: Settings → Connect → Webhook). Webhook-hemligheten krävs: skicka den som headern {header} eller lägg till {query} i URL:en.',
    adminWebhookSecretWord: 'hemlighet',
    adminWebhookSecretPlaceholder: 'Ny webhook-hemlighet (valfri)',
    adminPushOnApproved: 'Skicka pushavisering när ett önskemål godkänns',
    adminPushOnAvailable: 'Skicka pushavisering när en film/serie blir tillgänglig i Plex',
    adminEnableFcm: 'Aktivera valfri Firebase Cloud Messaging (FCM)',
    adminPasteFcmKey: 'Klistra in FCM-nyckel',
    adminTestPush: 'Testa push (ntfy)',
    adminUsersHelp: 'Ändringar sparas direkt. Nya användare får standardvärdena från fliken {tab}.',
    adminNoUsers: 'Inga användare ännu.',
    seerrTitle: 'Importera från Seerr',
    seerrDesc: 'Hämta användare och önskemålen de har skickat tidigare från Overseerr, Jellyseerr eller Seerr, så att de kan se vad de har önskat sig. API-nyckeln hittar du i Seerr under **Settings → General**. Inget om Seerr sparas.',
    seerrUrl: 'Seerr-adress',
    seerrApiKey: 'API-nyckel',
    seerrApiKeyPlaceholder: 'Klistra in API-nyckeln från Seerr',
    seerrFetchUsers: 'Hämta användare',
    seerrSelectAll: 'Välj alla',
    seerrRequests: '{count} önskemål',
    seerrAlreadyImported: '{count} redan importerade',
    seerrExisting: 'Finns här som {name}',
    seerrNew: 'Ny användare',
    seerrNotPlex: 'Inte ett Plex-konto – kan inte logga in här',
    seerrImportSelected: 'Importera valda ({count})',
    seerrImporting: 'Importerar … det kan ta en minut med många önskemål.',
    seerrDone: 'Klart: {created} nya användare, {linked} befintliga, {requests} önskemål importerade, {skipped} överhoppade.',
    seerrNoUsers: 'Hittade inga användare i Seerr.',
    seerrNote: 'Importerade önskemål behåller status och datum och räknas inte mot kvoten. Nya användare får standardvärdena från fliken {tab}. Kör du importen igen läggs bara det nya till.',
    seerrFoundAt: 'Hittade Seerr på {address} och använde den. Adressen du skrev når inte Seerr från där Guiderr körs.',
    updateTitle: 'Uppdateringar',
    updateCurrent: 'Du kör Guiderr {current}.',
    updateAvailable: '**Guiderr {latest}** är ute. Du kör {current}.',
    updateNewest: 'Du har den senaste versionen ({current}).',
    updateCheckedAt: 'Senast kontrollerad {time}',
    updateCheckNow: 'Sök efter uppdatering',
    updateCheckOff: 'Sökning efter nya versioner är avstängd (GUIDERR_UPDATE_CHECK=false).',
    updateCheckFailed: 'Kunde inte söka efter nya versioner: {error}',
    updateWhatsNew: 'Se vad som är nytt',
    updateDockerIntro: 'Guiderr körs i Docker, så containern måste uppdateras. I mappen med docker-compose.yml:',
    updateDockerScript: 'Installerad med installationsskriptet:',
    updateDockerGui: 'Portainer, Unraid eller Synology: hämta avbildningen ghcr.io/emigrante/guiderr:latest igen och återskapa containern. Dina data behålls.',
    updateCopy: 'Kopiera',
    updateCopied: 'Kopierat',
    updateNowIntro: 'Guiderr hämtar den nya versionen, bygger den och startar om. Det tar ett par minuter, och sidan är borta en liten stund medan den startar. Dina data behålls.',
    updateNow: 'Uppdatera till {version}',
    updateManualIntro: 'Uppdatera för hand i Guiderr-mappen:',
    updateRestartHint: 'Starta sedan om Guiderr, t.ex. med sudo systemctl restart guiderr.',
    updateBlockedDisabled: 'Uppdatering härifrån är avstängd (GUIDERR_SELF_UPDATE=false).',
    updateBlockedNoGit: 'Den här installationen är ingen git-klon (eller så saknas git), så den kan inte uppdatera sig själv. Installera med installationsskriptet eller git clone för att kunna uppdatera härifrån.',
    updateBlockedDevelopment: 'Guiderr körs i utvecklingsläge (NODE_ENV är inte production), så den uppdateras inte härifrån.',
    updateBlockedReadOnly: 'Guiderr kan inte skriva till sin egen mapp, så den kan inte uppdatera sig själv.',
    updateBlockedBranch: 'Installationen är inte på main-grenen, så den uppdateras inte härifrån.',
    updateBlockedLocalChanges: 'Filer i installationen har ändrats för hand, och en uppdatering härifrån skulle skriva över dem.',
    updateStepFetch: 'Hämtar den nya versionen',
    updateStepInstall: 'Installerar paket',
    updateStepBuild: 'Bygger',
    updateStepRestart: 'Startar om',
    updateStepRollback: 'Uppdateringen misslyckades. Återställer föregående version …',
    updateWaitingRestart: 'Väntar på att Guiderr kommer tillbaka. Sidan laddas om av sig själv.',
    updateFailed: 'Uppdateringen misslyckades. Föregående version är återställd och körs som tidigare.',
    updateBannerText: '**Guiderr {latest}** är ute. Du kör {current}.',
    updateBannerAction: 'Uppdatera',
    updateBannerDockerAction: 'Så uppdaterar du',
    updateBannerDismiss: 'Dölj till nästa version',
    repairTitle: 'Reparera säsonger i Sonarr',
    repairDesc: 'Serier som önskades med en tidigare version kunde hamna i Sonarr med alla säsonger avbockade, så att inget laddades ned. Här hittar du önskade säsonger som fortfarande saknar avsnitt och inte är markerade för nedladdning. Reparationen markerar dem för nedladdning och startar en sökning. Andra säsonger lämnas som de är.',
    repairScan: 'Kontrollera Sonarr',
    repairNone: 'Alla önskade säsonger är markerade för nedladdning. Inget att reparera.',
    repairSeasons: 'Säsonger som inte är markerade: {list}',
    repairWishedBy: 'Önskad av {users}',
    repairSelected: 'Reparera valda ({count})',
    repairDone: 'Klart: {seasons} säsonger i {series} serier är markerade för nedladdning, och Sonarr söker efter dem.',
    repairFailed: 'Kunde inte reparera: {titles}',
    adminNoEmail: 'Ingen e-postadress',
    adminServerAccess: 'Serveråtkomst',
    adminMovieQuota: 'Filmkvot',
    adminSeriesQuota: 'Seriekvot',
    adminQuotaUsed: 'använt {used}',
    adminCanRequest: 'Får önska',
    adminPermSeries: 'TV-serier',
    adminPermSeries4k: 'TV-serier 4K',
    adminPermMovies: 'Filmer',
    adminPermMovies4k: 'Filmer 4K',
    adminFileTooLarge: 'Filen är för stor (max {kb} KB).',
    adminUploadFailed: 'Kunde inte ladda upp filen',
    adminNone: 'Ingen',
    adminReplaceImage: 'Byt bild',
    adminUpload: 'Ladda upp',
    adminRemove: 'Ta bort',
    adminSaveFailed: 'Kunde inte spara',
    adminWatermarkTitle: 'Logotyp som vattenstämpel',
    adminWatermarkDesc: 'Visar logotypen svagt mitt på skärmen på alla sidor, även inloggningen. Den står still när man skrollar.',
    adminShowWatermark: 'Visa vattenstämpel',
    adminStrength: 'Styrka',
    adminBuilt: 'byggd {date}',
    adminRunningFromSource: 'körs från källkod',
    emailSaved: 'E-postinställningar sparade.',
    emailOffWarning:
      'E-postaviseringar är **avstängda**, så inga mejl om önskemål skickas. Kryssa i **Skicka e-post** och tryck på **Spara e-postinställningar**. ”Skicka testmejl” fungerar även utan detta, eftersom det använder det som står i fälten.',
    emailUnsaved: 'Du har ändringar som inte är sparade. Aviseringar använder bara det som är sparat.',
    emailServerTitle: 'E-postserver (SMTP)',
    emailServerDesc:
      'Används för att meddela administratören om nya önskemål, och den som önskade när önskemålet godkänns, avslås eller blir tillgängligt.',
    emailSend: 'Skicka e-post',
    emailOwnSmtp: 'Egen SMTP-server',
    emailGmailAddress: 'Gmail-adress',
    emailAppPassword: 'Applösenord',
    emailKeepBlank: 'Lämna tomt för att behålla',
    emailGmailHelp:
      'Gmail kräver ett **applösenord**, inte ditt vanliga lösenord. Slå på tvåstegsverifiering för Google-kontot och skapa ett applösenord på {link}. Servern {server} används automatiskt.',
    emailSmtpServer: 'SMTP-server',
    emailPort: 'Port',
    emailSecurity: 'Säkerhet',
    emailSecurityNone: 'Ingen (25)',
    emailUsername: 'Användarnamn',
    emailUsernamePlaceholder: 'Tomt om servern inte kräver inloggning',
    emailPassword: 'Lösenord',
    emailFromName: 'Avsändarnamn',
    emailFromAddress: 'Avsändaradress',
    emailFromAddressGmailNote: '(valfri, standard är Gmail-adressen)',
    emailAdminRecipients: 'Administratörsmottagare (kommaseparerade)',
    emailAdminRecipientsPlaceholder: 'Tomt = alla administratörers e-postadresser',
    emailPublicUrl: 'Portalens adress (för länkar i e-post)',
    emailUseThis: 'Använd den här',
    emailSendTestTo: 'Skicka test till',
    emailSendTestToPlaceholder: 'Tomt = din egen adress',
    emailSendTest: 'Skicka testmejl',
    emailSaveSettings: 'Spara e-postinställningar',
    emailSendThis: 'Skicka det här mejlet',
    emailSubject: 'Ämne',
    emailBody: 'Innehåll',
    emailPreview: 'Förhandsvisning med exempeldata',
    emailResetDefault: 'Återställ standard',
    emailSendTemplateTest: 'Skicka test av den här mallen',
    emailSaveTemplates: 'Spara mallar',
    emailMacros: 'Makron',
    emailMacrosHelp: 'Klicka för att infoga där markören står i ämne eller innehåll.',
    emailConditionalTitle: 'Visa text bara när något finns',
    emailConditionalIfHelp: 'Texten tas bara med när makrot har ett värde, t.ex. bara när fler avsnitt kommer.',
    emailConditionalIfNotHelp: 'Det motsatta: tas med när makrot är tomt.',
  },
  da: {
    adminConfigSaved: 'Konfigurationen er gemt og krypteret på serveren.',
    adminPaletteFromLogo: 'Farvepalet hentet fra {file} ({color})',
    adminBrandingReset: 'Standardudseendet er gendannet.',
    adminSyncDone: 'Synkroniseringen er færdig.',
    adminStackTitle: 'Forbind din egen mediestak',
    adminStackSteps: '1. Vælg Plex-server · 2. Tilføj TMDB-nøgle · 3. Tilføj Sonarr/Radarr (og evt. 4K) · 4. Klik på',
    adminStatusConfigured: 'Konfigureret',
    adminStatusWaiting: 'Venter',
    adminNotTested: 'Ikke testet',
    adminServerUrl: 'Server-URL',
    adminPastePlexToken: 'Indsæt Plex-token',
    adminMachineIdPlaceholder: 'Valgfrit server-ID',
    adminClientIdLabel: 'PLEX_CLIENT_ID (oprettes for hver Docker-installation)',
    adminClientIdPlaceholder: 'Oprettes automatisk ved start',
    adminNewId: 'Nyt ID',
    adminDiscoveredServers: 'Plex-servere på den indloggede konto ({count})',
    adminServerOwned: 'Ejer',
    adminServerShared: 'Delt',
    adminServerSelectedToast: 'Valgte Plex-serveren "{name}" ({uri})',
    adminSelected: 'Valgt',
    adminSelectThis: 'Vælg denne',
    adminConnLocal: '[Lokalt LAN]',
    adminConnRemote: '[Ekstern]',
    adminConnRelay: '[Relay]',
    adminFetchMyServers: 'Hent mine Plex-servere',
    adminPasteTmdbKey: 'Indsæt TMDB API-nøgle',
    traktHelp: 'Valgfrit. Giver listerne »Mest sete« og »Mest downloadede« (det, Trakt-brugere har set og føjet til deres samling i denne uge) under Tilføj ønske. Opret en gratis API-app på trakt.tv → Settings → Your API Apps (Redirect URI: urn:ietf:wg:oauth:2.0:oob), og indsæt dens Client ID.',
    adminPasteTraktKey: 'Indsæt Trakt Client ID',
    adminSonarrTitle: 'Sonarr (tv-serier)',
    adminRadarrTitle: 'Radarr (film)',
    adminDockerInstall: 'Universel Docker-installation',
    adminOwnerLinked: 'Ejer forbundet via Plex OAuth',
    adminNotLocked: 'Ikke låst (første Plex-login bliver admin)',
    adminDockerInfo:
      'Hver instans opretter sin egen krypteringsnøgle og sit eget Client ID ved start, så alle kan køre den i Docker og forbinde deres egen Plex-server.',
    adminTestFreshStart: 'Test en frisk Docker-start',
    adminConfirmReset: 'Bekræft nulstilling',
    adminDefaultAccess: 'Standardadgang for nye brugere',
    adminQuotaPeriodHelp: 'Kvoten gælder pr. kalenderperiode (dag, uge fra mandag, måned eller år), og afviste ønsker tæller ikke.',
    adminBrandingSaved: 'Udseende og servernavn gemt ("{heading}").',
    adminServerNameSaved: 'Servernavn gemt: "{heading}"',
    adminFrontPageText: 'Overskrift på forsiden:',
    adminLivePreview: 'Live forhåndsvisning (web + Android Material 3)',
    adminSwatchPrimary: 'Primær',
    adminSwatchPrimaryHover: 'Primær (hover)',
    adminSwatchAccent: 'Accent',
    adminSwatchContrast: 'Kontrasttekst',
    adminFaviconDesc: 'Ikonet i browserfanen. Upload .ico, .png eller .svg, helst kvadratisk (32×32 eller større).',
    adminFaviconSaved: 'Favicon gemt.',
    adminFaviconRemoved: 'Favicon fjernet.',
    adminEmailLogoTitle: 'Logo i e-mails',
    adminEmailLogoDesc:
      'Bruges af makroen <logo> i e-mail-skabelonerne. PNG, JPG eller GIF (e-mailprogrammer viser ikke SVG). Uden eget e-mail-logo bruges hovedlogoet, medmindre det er SVG.',
    adminEmailLogoSaved: 'E-mail-logo gemt.',
    adminEmailLogoRemoved: 'E-mail-logo fjernet.',
    adminWebhookEndpoints: 'Webhook-adresser',
    adminWebhookHelp:
      'Tilføj disse URL’er i Sonarr, Radarr og Plex (Sonarr/Radarr: Settings → Connect → Webhook). Webhook-hemmeligheden er påkrævet: send den som headeren {header} eller tilføj {query} til URL’en.',
    adminWebhookSecretWord: 'hemmelighed',
    adminWebhookSecretPlaceholder: 'Ny webhook-hemmelighed (valgfri)',
    adminPushOnApproved: 'Send pushnotifikation, når et ønske bliver godkendt',
    adminPushOnAvailable: 'Send pushnotifikation, når en film/serie bliver tilgængelig i Plex',
    adminEnableFcm: 'Slå valgfri Firebase Cloud Messaging (FCM) til',
    adminPasteFcmKey: 'Indsæt FCM-nøgle',
    adminTestPush: 'Test push (ntfy)',
    adminUsersHelp: 'Ændringer gemmes med det samme. Nye brugere får standardværdierne fra fanen {tab}.',
    adminNoUsers: 'Ingen brugere endnu.',
    seerrTitle: 'Importér fra Seerr',
    seerrDesc: 'Hent brugere og de ønsker, de har sendt tidligere, fra Overseerr, Jellyseerr eller Seerr, så de kan se, hvad de har ønsket sig. API-nøglen finder du i Seerr under **Settings → General**. Intet om Seerr gemmes.',
    seerrUrl: 'Seerr-adresse',
    seerrApiKey: 'API-nøgle',
    seerrApiKeyPlaceholder: 'Indsæt API-nøglen fra Seerr',
    seerrFetchUsers: 'Hent brugere',
    seerrSelectAll: 'Vælg alle',
    seerrRequests: '{count} ønsker',
    seerrAlreadyImported: '{count} allerede importeret',
    seerrExisting: 'Findes her som {name}',
    seerrNew: 'Ny bruger',
    seerrNotPlex: 'Ikke en Plex-konto – kan ikke logge ind her',
    seerrImportSelected: 'Importér valgte ({count})',
    seerrImporting: 'Importerer … det kan tage et minut med mange ønsker.',
    seerrDone: 'Færdig: {created} nye brugere, {linked} eksisterende, {requests} ønsker importeret, {skipped} sprunget over.',
    seerrNoUsers: 'Fandt ingen brugere i Seerr.',
    seerrNote: 'Importerede ønsker beholder status og dato og tæller ikke med i kvoten. Nye brugere får standardværdierne fra fanen {tab}. Kører du importen igen, tilføjes kun det nye.',
    seerrFoundAt: 'Fandt Seerr på {address} og brugte den. Adressen du skrev, når ikke Seerr fra der, hvor Guiderr kører.',
    updateTitle: 'Opdateringer',
    updateCurrent: 'Du kører Guiderr {current}.',
    updateAvailable: '**Guiderr {latest}** er ude. Du kører {current}.',
    updateNewest: 'Du har den nyeste version ({current}).',
    updateCheckedAt: 'Sidst tjekket {time}',
    updateCheckNow: 'Søg efter opdatering',
    updateCheckOff: 'Søgning efter nye versioner er slået fra (GUIDERR_UPDATE_CHECK=false).',
    updateCheckFailed: 'Kunne ikke søge efter nye versioner: {error}',
    updateWhatsNew: 'Se hvad der er nyt',
    updateDockerIntro: 'Guiderr kører i Docker, så containeren skal opdateres. I mappen med docker-compose.yml:',
    updateDockerScript: 'Installeret med installationsscriptet:',
    updateDockerGui: 'Portainer, Unraid eller Synology: hent image ghcr.io/emigrante/guiderr:latest igen og genopret containeren. Dine data bevares.',
    updateCopy: 'Kopiér',
    updateCopied: 'Kopieret',
    updateNowIntro: 'Guiderr henter den nye version, bygger den og genstarter. Det tager et par minutter, og siden er væk et øjeblik, mens den starter. Dine data bevares.',
    updateNow: 'Opdatér til {version}',
    updateManualIntro: 'Opdatér i hånden i Guiderr-mappen:',
    updateRestartHint: 'Genstart derefter Guiderr, f.eks. med sudo systemctl restart guiderr.',
    updateBlockedDisabled: 'Opdatering herfra er slået fra (GUIDERR_SELF_UPDATE=false).',
    updateBlockedNoGit: 'Denne installation er ikke en git-klon (eller git mangler), så den kan ikke opdatere sig selv. Installér med installationsscriptet eller git clone for at kunne opdatere herfra.',
    updateBlockedDevelopment: 'Guiderr kører i udviklingstilstand (NODE_ENV er ikke production), så den opdateres ikke herfra.',
    updateBlockedReadOnly: 'Guiderr kan ikke skrive til sin egen mappe, så den kan ikke opdatere sig selv.',
    updateBlockedBranch: 'Installationen er ikke på main-grenen, så den opdateres ikke herfra.',
    updateBlockedLocalChanges: 'Filer i installationen er ændret i hånden, og en opdatering herfra ville overskrive dem.',
    updateStepFetch: 'Henter den nye version',
    updateStepInstall: 'Installerer pakker',
    updateStepBuild: 'Bygger',
    updateStepRestart: 'Genstarter',
    updateStepRollback: 'Opdateringen mislykkedes. Sætter den forrige version tilbage …',
    updateWaitingRestart: 'Venter på, at Guiderr kommer tilbage. Siden genindlæses af sig selv.',
    updateFailed: 'Opdateringen mislykkedes. Den forrige version er sat tilbage og kører som før.',
    updateBannerText: '**Guiderr {latest}** er ude. Du kører {current}.',
    updateBannerAction: 'Opdatér',
    updateBannerDockerAction: 'Sådan opdaterer du',
    updateBannerDismiss: 'Skjul til næste version',
    repairTitle: 'Reparér sæsoner i Sonarr',
    repairDesc: 'Serier, der blev ønsket med en tidligere version, kunne ende i Sonarr med alle sæsoner fravalgt, så intet blev hentet. Her finder du ønskede sæsoner, som stadig mangler afsnit og ikke er markeret til download. Reparationen markerer dem til download og starter en søgning. Andre sæsoner forbliver som de er.',
    repairScan: 'Tjek Sonarr',
    repairNone: 'Alle ønskede sæsoner er markeret til download. Intet at reparere.',
    repairSeasons: 'Sæsoner, der ikke er markeret: {list}',
    repairWishedBy: 'Ønsket af {users}',
    repairSelected: 'Reparér valgte ({count})',
    repairDone: 'Færdig: {seasons} sæsoner i {series} serier er markeret til download, og Sonarr søger efter dem.',
    repairFailed: 'Kunne ikke reparere: {titles}',
    adminNoEmail: 'Ingen e-mailadresse',
    adminServerAccess: 'Serveradgang',
    adminMovieQuota: 'Filmkvote',
    adminSeriesQuota: 'Seriekvote',
    adminQuotaUsed: 'brugt {used}',
    adminCanRequest: 'Må ønske',
    adminPermSeries: 'Tv-serier',
    adminPermSeries4k: 'Tv-serier 4K',
    adminPermMovies: 'Film',
    adminPermMovies4k: 'Film 4K',
    adminFileTooLarge: 'Filen er for stor (maks. {kb} KB).',
    adminUploadFailed: 'Kunne ikke uploade filen',
    adminNone: 'Ingen',
    adminReplaceImage: 'Skift billede',
    adminUpload: 'Upload',
    adminRemove: 'Fjern',
    adminSaveFailed: 'Kunne ikke gemme',
    adminWatermarkTitle: 'Logo som vandmærke',
    adminWatermarkDesc: 'Viser logoet svagt midt på skærmen på alle sider, også login. Det står stille, når man scroller.',
    adminShowWatermark: 'Vis vandmærke',
    adminStrength: 'Styrke',
    adminBuilt: 'bygget {date}',
    adminRunningFromSource: 'kører fra kildekode',
    emailSaved: 'E-mail-indstillinger gemt.',
    emailOffWarning:
      'E-mail-notifikationer er **slået fra**, så der sendes ingen e-mails om ønsker. Slå **Send e-mail** til, og tryk på **Gem e-mail-indstillinger**. »Send test-e-mail« virker også uden dette, fordi den bruger det, der står i felterne.',
    emailUnsaved: 'Du har ændringer, der ikke er gemt. Notifikationer bruger kun det, der er gemt.',
    emailServerTitle: 'E-mail-server (SMTP)',
    emailServerDesc:
      'Bruges til at give administratoren besked om nye ønsker, og til at give den, der ønskede, besked, når ønsket er godkendt, afvist eller tilgængeligt.',
    emailSend: 'Send e-mail',
    emailOwnSmtp: 'Egen SMTP-server',
    emailGmailAddress: 'Gmail-adresse',
    emailAppPassword: 'App-adgangskode',
    emailKeepBlank: 'Lad stå tom for at beholde',
    emailGmailHelp:
      'Gmail kræver en **app-adgangskode**, ikke din normale adgangskode. Slå totrinsbekræftelse til på Google-kontoen, og opret en app-adgangskode på {link}. Serveren {server} bruges automatisk.',
    emailSmtpServer: 'SMTP-server',
    emailPort: 'Port',
    emailSecurity: 'Sikkerhed',
    emailSecurityNone: 'Ingen (25)',
    emailUsername: 'Brugernavn',
    emailUsernamePlaceholder: 'Tom, hvis serveren ikke kræver login',
    emailPassword: 'Adgangskode',
    emailFromName: 'Afsendernavn',
    emailFromAddress: 'Afsenderadresse',
    emailFromAddressGmailNote: '(valgfri, standard er Gmail-adressen)',
    emailAdminRecipients: 'Administratormodtagere (kommasepareret)',
    emailAdminRecipientsPlaceholder: 'Tom = alle administratorers e-mailadresser',
    emailPublicUrl: 'Portalens adresse (til links i e-mails)',
    emailUseThis: 'Brug denne',
    emailSendTestTo: 'Send test til',
    emailSendTestToPlaceholder: 'Tom = din egen adresse',
    emailSendTest: 'Send test-e-mail',
    emailSaveSettings: 'Gem e-mail-indstillinger',
    emailSendThis: 'Send denne e-mail',
    emailSubject: 'Emne',
    emailBody: 'Indhold',
    emailPreview: 'Forhåndsvisning med eksempeldata',
    emailResetDefault: 'Gendan standard',
    emailSendTemplateTest: 'Send en test af denne skabelon',
    emailSaveTemplates: 'Gem skabeloner',
    emailMacros: 'Makroer',
    emailMacrosHelp: 'Klik for at indsætte, hvor markøren står i emne eller indhold.',
    emailConditionalTitle: 'Vis kun tekst, når der er noget',
    emailConditionalIfHelp: 'Teksten kommer kun med, når makroen har en værdi, f.eks. kun når der kommer flere afsnit.',
    emailConditionalIfNotHelp: 'Det modsatte: kommer med, når makroen er tom.',
  },
  fi: {
    adminConfigSaved: 'Asetukset tallennettu ja salattu palvelimelle.',
    adminPaletteFromLogo: 'Väripaletti otettu tiedostosta {file} ({color})',
    adminBrandingReset: 'Oletusulkoasu palautettu.',
    adminSyncDone: 'Synkronointi valmis.',
    adminStackTitle: 'Yhdistä oma mediapalvelukokonaisuutesi',
    adminStackSteps: '1. Valitse Plex-palvelin · 2. Lisää TMDB-avain · 3. Lisää Sonarr/Radarr (ja 4K, jos on) · 4. Napsauta',
    adminStatusConfigured: 'Määritetty',
    adminStatusWaiting: 'Odottaa',
    adminNotTested: 'Ei testattu',
    adminServerUrl: 'Palvelimen URL',
    adminPastePlexToken: 'Liitä Plex-tunnus',
    adminMachineIdPlaceholder: 'Valinnainen palvelintunnus',
    adminClientIdLabel: 'PLEX_CLIENT_ID (luodaan jokaiselle Docker-asennukselle)',
    adminClientIdPlaceholder: 'Luodaan automaattisesti käynnistyksessä',
    adminNewId: 'Uusi tunnus',
    adminDiscoveredServers: 'Kirjautuneen tilin Plex-palvelimet ({count})',
    adminServerOwned: 'Omistaja',
    adminServerShared: 'Jaettu',
    adminServerSelectedToast: 'Valittu Plex-palvelin "{name}" ({uri})',
    adminSelected: 'Valittu',
    adminSelectThis: 'Valitse tämä',
    adminConnLocal: '[Paikallinen LAN]',
    adminConnRemote: '[Etä]',
    adminConnRelay: '[Relay]',
    adminFetchMyServers: 'Hae Plex-palvelimeni',
    adminPasteTmdbKey: 'Liitä TMDB:n API-avain',
    traktHelp: 'Valinnainen. Lisää Lisää toive -sivulle listat ”Katsotuimmat” ja ”Ladatuimmat” (mitä Traktin käyttäjät ovat katsoneet ja lisänneet kokoelmaansa tällä viikolla). Luo ilmainen API-sovellus: trakt.tv → Settings → Your API Apps (Redirect URI: urn:ietf:wg:oauth:2.0:oob) ja liitä sen Client ID.',
    adminPasteTraktKey: 'Liitä Traktin Client ID',
    adminSonarrTitle: 'Sonarr (TV-sarjat)',
    adminRadarrTitle: 'Radarr (elokuvat)',
    adminDockerInstall: 'Yleinen Docker-asennus',
    adminOwnerLinked: 'Omistaja yhdistetty Plex OAuthilla',
    adminNotLocked: 'Ei lukittu (ensimmäisestä Plex-kirjautujasta tulee ylläpitäjä)',
    adminDockerInfo:
      'Jokainen asennus luo käynnistyessään oman salausavaimen ja Client ID:n, joten kuka tahansa voi ajaa sen Dockerissa ja yhdistää oman Plex-palvelimensa.',
    adminTestFreshStart: 'Testaa uusi Docker-käynnistys',
    adminConfirmReset: 'Vahvista nollaus',
    adminDefaultAccess: 'Uusien käyttäjien oletusoikeudet',
    adminQuotaPeriodHelp: 'Kiintiö on kalenterijaksokohtainen (päivä, viikko maanantaista, kuukausi tai vuosi), eivätkä hylätyt toiveet kuluta sitä.',
    adminBrandingSaved: 'Ulkoasu ja palvelimen nimi tallennettu ("{heading}").',
    adminServerNameSaved: 'Palvelimen nimi tallennettu: "{heading}"',
    adminFrontPageText: 'Etusivun otsikko:',
    adminLivePreview: 'Esikatselu (verkko + Android Material 3)',
    adminSwatchPrimary: 'Pääväri',
    adminSwatchPrimaryHover: 'Pääväri (hover)',
    adminSwatchAccent: 'Korostus',
    adminSwatchContrast: 'Kontrastiteksti',
    adminFaviconDesc: 'Selaimen välilehden kuvake. Lataa .ico, .png tai .svg, mieluiten neliö (32×32 tai suurempi).',
    adminFaviconSaved: 'Favicon tallennettu.',
    adminFaviconRemoved: 'Favicon poistettu.',
    adminEmailLogoTitle: 'Sähköpostin logo',
    adminEmailLogoDesc:
      'Käytetään sähköpostipohjien <logo>-makrossa. PNG, JPG tai GIF (sähköpostiohjelmat eivät näytä SVG:tä). Ilman omaa sähköpostilogoa käytetään päälogoa, jos se ei ole SVG.',
    adminEmailLogoSaved: 'Sähköpostin logo tallennettu.',
    adminEmailLogoRemoved: 'Sähköpostin logo poistettu.',
    adminWebhookEndpoints: 'Webhook-osoitteet',
    adminWebhookHelp:
      'Lisää nämä URL-osoitteet Sonarriin, Radarriin ja Plexiin (Sonarr/Radarr: Settings → Connect → Webhook). Webhook-salaisuus on pakollinen: lähetä se otsakkeena {header} tai lisää URL-osoitteeseen {query}.',
    adminWebhookSecretWord: 'salaisuus',
    adminWebhookSecretPlaceholder: 'Uusi webhook-salaisuus (valinnainen)',
    adminPushOnApproved: 'Lähetä push-ilmoitus, kun toive hyväksytään',
    adminPushOnAvailable: 'Lähetä push-ilmoitus, kun elokuva/sarja tulee saataville Plexiin',
    adminEnableFcm: 'Ota käyttöön valinnainen Firebase Cloud Messaging (FCM)',
    adminPasteFcmKey: 'Liitä FCM-avain',
    adminTestPush: 'Testaa push (ntfy)',
    adminUsersHelp: 'Muutokset tallentuvat heti. Uudet käyttäjät saavat oletusarvot välilehdeltä {tab}.',
    adminNoUsers: 'Ei vielä käyttäjiä.',
    seerrTitle: 'Tuo Seerristä',
    seerrDesc: 'Tuo käyttäjät ja heidän aiemmat pyyntönsä Overseerristä, Jellyseerristä tai Seerristä, jotta he näkevät, mitä ovat toivoneet. API-avaimen löydät Seerristä kohdasta **Settings → General**. Seerristä ei tallenneta mitään.',
    seerrUrl: 'Seerrin osoite',
    seerrApiKey: 'API-avain',
    seerrApiKeyPlaceholder: 'Liitä API-avain Seerristä',
    seerrFetchUsers: 'Hae käyttäjät',
    seerrSelectAll: 'Valitse kaikki',
    seerrRequests: '{count} pyyntöä',
    seerrAlreadyImported: '{count} jo tuotu',
    seerrExisting: 'Löytyy täältä nimellä {name}',
    seerrNew: 'Uusi käyttäjä',
    seerrNotPlex: 'Ei Plex-tili – ei voi kirjautua tänne',
    seerrImportSelected: 'Tuo valitut ({count})',
    seerrImporting: 'Tuodaan … tämä voi kestää minuutin, jos pyyntöjä on paljon.',
    seerrDone: 'Valmis: {created} uutta käyttäjää, {linked} olemassa olevaa, {requests} toivetta tuotu, {skipped} ohitettu.',
    seerrNoUsers: 'Seerristä ei löytynyt käyttäjiä.',
    seerrNote: 'Tuodut toiveet säilyttävät tilansa ja päivämääränsä eivätkä kuluta kiintiötä. Uudet käyttäjät saavat oletusarvot välilehdeltä {tab}. Jos tuot uudelleen, vain uudet lisätään.',
    seerrFoundAt: 'Seerr löytyi osoitteesta {address}, ja sitä käytettiin. Kirjoittamasi osoite ei tavoita Seerriä sieltä, missä Guiderr toimii.',
    updateTitle: 'Päivitykset',
    updateCurrent: 'Käytössäsi on Guiderr {current}.',
    updateAvailable: '**Guiderr {latest}** on julkaistu. Käytössäsi on {current}.',
    updateNewest: 'Käytössäsi on uusin versio ({current}).',
    updateCheckedAt: 'Tarkistettu viimeksi {time}',
    updateCheckNow: 'Tarkista päivitykset',
    updateCheckOff: 'Uusien versioiden tarkistus on poistettu käytöstä (GUIDERR_UPDATE_CHECK=false).',
    updateCheckFailed: 'Uusia versioita ei voitu tarkistaa: {error}',
    updateWhatsNew: 'Katso uutuudet',
    updateDockerIntro: 'Guiderr toimii Dockerissa, joten kontti on päivitettävä. Kansiossa, jossa docker-compose.yml on:',
    updateDockerScript: 'Asennettu asennusskriptillä:',
    updateDockerGui: 'Portainer, Unraid tai Synology: hae levykuva ghcr.io/emigrante/guiderr:latest uudelleen ja luo kontti uudelleen. Tietosi säilyvät.',
    updateCopy: 'Kopioi',
    updateCopied: 'Kopioitu',
    updateNowIntro: 'Guiderr hakee uuden version, kokoaa sen ja käynnistyy uudelleen. Se kestää pari minuuttia, ja sivu on hetken poissa käynnistyksen aikana. Tietosi säilyvät.',
    updateNow: 'Päivitä versioon {version}',
    updateManualIntro: 'Päivitä käsin Guiderr-kansiossa:',
    updateRestartHint: 'Käynnistä Guiderr sitten uudelleen, esim. komennolla sudo systemctl restart guiderr.',
    updateBlockedDisabled: 'Päivitys täältä on poistettu käytöstä (GUIDERR_SELF_UPDATE=false).',
    updateBlockedNoGit: 'Tämä asennus ei ole git-klooni (tai git puuttuu), joten se ei voi päivittää itseään. Asenna asennusskriptillä tai git clone -komennolla, niin voit päivittää täältä.',
    updateBlockedDevelopment: 'Guiderr toimii kehitystilassa (NODE_ENV ei ole production), joten sitä ei päivitetä täältä.',
    updateBlockedReadOnly: 'Guiderr ei voi kirjoittaa omaan kansioonsa, joten se ei voi päivittää itseään.',
    updateBlockedBranch: 'Asennus ei ole main-haarassa, joten sitä ei päivitetä täältä.',
    updateBlockedLocalChanges: 'Asennuksen tiedostoja on muutettu käsin, ja päivitys täältä korvaisi ne.',
    updateStepFetch: 'Haetaan uutta versiota',
    updateStepInstall: 'Asennetaan paketteja',
    updateStepBuild: 'Kootaan',
    updateStepRestart: 'Käynnistetään uudelleen',
    updateStepRollback: 'Päivitys epäonnistui. Palautetaan edellinen versio …',
    updateWaitingRestart: 'Odotetaan, että Guiderr palaa. Sivu latautuu uudelleen itsestään.',
    updateFailed: 'Päivitys epäonnistui. Edellinen versio on palautettu ja toimii kuten ennen.',
    updateBannerText: '**Guiderr {latest}** on julkaistu. Käytössäsi on {current}.',
    updateBannerAction: 'Päivitä',
    updateBannerDockerAction: 'Näin päivität',
    updateBannerDismiss: 'Piilota seuraavaan versioon asti',
    repairTitle: 'Korjaa tuotantokaudet Sonarrissa',
    repairDesc: 'Aiemmalla versiolla toivotut sarjat saattoivat päätyä Sonarriin niin, ettei yhtään tuotantokautta ollut valittu, eikä mitään ladattu. Tämä etsii toivotut kaudet, joista puuttuu yhä jaksoja ja joita ei ole merkitty ladattaviksi. Korjaus merkitsee ne ladattaviksi ja käynnistää haun. Muihin kausiin ei kosketa.',
    repairScan: 'Tarkista Sonarr',
    repairNone: 'Kaikki toivotut kaudet on merkitty ladattaviksi. Ei korjattavaa.',
    repairSeasons: 'Merkitsemättömät kaudet: {list}',
    repairWishedBy: 'Toivoja: {users}',
    repairSelected: 'Korjaa valitut ({count})',
    repairDone: 'Valmis: {seasons} kautta {series} sarjassa on merkitty ladattaviksi, ja Sonarr hakee niitä.',
    repairFailed: 'Korjaus epäonnistui: {titles}',
    adminNoEmail: 'Ei sähköpostiosoitetta',
    adminServerAccess: 'Palvelinoikeus',
    adminMovieQuota: 'Elokuvakiintiö',
    adminSeriesQuota: 'Sarjakiintiö',
    adminQuotaUsed: 'käytetty {used}',
    adminCanRequest: 'Saa toivoa',
    adminPermSeries: 'TV-sarjat',
    adminPermSeries4k: 'TV-sarjat 4K',
    adminPermMovies: 'Elokuvat',
    adminPermMovies4k: 'Elokuvat 4K',
    adminFileTooLarge: 'Tiedosto on liian suuri (enintään {kb} kt).',
    adminUploadFailed: 'Tiedostoa ei voitu ladata',
    adminNone: 'Ei mitään',
    adminReplaceImage: 'Vaihda kuva',
    adminUpload: 'Lataa',
    adminRemove: 'Poista',
    adminSaveFailed: 'Tallennus epäonnistui',
    adminWatermarkTitle: 'Logo vesileimana',
    adminWatermarkDesc: 'Näyttää logon himmeänä keskellä näyttöä kaikilla sivuilla, myös kirjautumisessa. Se pysyy paikallaan vieritettäessä.',
    adminShowWatermark: 'Näytä vesileima',
    adminStrength: 'Voimakkuus',
    adminBuilt: 'koottu {date}',
    adminRunningFromSource: 'ajetaan lähdekoodista',
    emailSaved: 'Sähköpostiasetukset tallennettu.',
    emailOffWarning:
      'Sähköposti-ilmoitukset ovat **pois päältä**, joten toiveista ei lähetetä sähköpostia. Valitse **Lähetä sähköpostia** ja paina **Tallenna sähköpostiasetukset**. ”Lähetä testiviesti” toimii ilman tätäkin, koska se käyttää kenttien sisältöä.',
    emailUnsaved: 'Sinulla on tallentamattomia muutoksia. Ilmoitukset käyttävät vain tallennettuja asetuksia.',
    emailServerTitle: 'Sähköpostipalvelin (SMTP)',
    emailServerDesc:
      'Käytetään ilmoittamaan ylläpitäjälle uusista toiveista ja toiveen tekijälle, kun toive hyväksytään, hylätään tai tulee saataville.',
    emailSend: 'Lähetä sähköpostia',
    emailOwnSmtp: 'Oma SMTP-palvelin',
    emailGmailAddress: 'Gmail-osoite',
    emailAppPassword: 'Sovellussalasana',
    emailKeepBlank: 'Jätä tyhjäksi säilyttääksesi',
    emailGmailHelp:
      'Gmail vaatii **sovellussalasanan**, ei tavallista salasanaa. Ota Google-tilillä käyttöön kaksivaiheinen vahvistus ja luo sovellussalasana osoitteessa {link}. Palvelinta {server} käytetään automaattisesti.',
    emailSmtpServer: 'SMTP-palvelin',
    emailPort: 'Portti',
    emailSecurity: 'Suojaus',
    emailSecurityNone: 'Ei mitään (25)',
    emailUsername: 'Käyttäjänimi',
    emailUsernamePlaceholder: 'Tyhjä, jos palvelin ei vaadi kirjautumista',
    emailPassword: 'Salasana',
    emailFromName: 'Lähettäjän nimi',
    emailFromAddress: 'Lähettäjän osoite',
    emailFromAddressGmailNote: '(valinnainen, oletuksena Gmail-osoite)',
    emailAdminRecipients: 'Ylläpitäjävastaanottajat (pilkuin eroteltuina)',
    emailAdminRecipientsPlaceholder: 'Tyhjä = kaikkien ylläpitäjien sähköpostiosoitteet',
    emailPublicUrl: 'Portaalin osoite (sähköpostien linkkejä varten)',
    emailUseThis: 'Käytä tätä',
    emailSendTestTo: 'Lähetä testi osoitteeseen',
    emailSendTestToPlaceholder: 'Tyhjä = oma osoitteesi',
    emailSendTest: 'Lähetä testiviesti',
    emailSaveSettings: 'Tallenna sähköpostiasetukset',
    emailSendThis: 'Lähetä tämä sähköposti',
    emailSubject: 'Aihe',
    emailBody: 'Sisältö',
    emailPreview: 'Esikatselu esimerkkitiedoilla',
    emailResetDefault: 'Palauta oletus',
    emailSendTemplateTest: 'Lähetä testi tästä pohjasta',
    emailSaveTemplates: 'Tallenna pohjat',
    emailMacros: 'Makrot',
    emailMacrosHelp: 'Napsauta lisätäksesi kohtaan, jossa kohdistin on aiheessa tai sisällössä.',
    emailConditionalTitle: 'Näytä teksti vain, kun jotain on',
    emailConditionalIfHelp: 'Teksti otetaan mukaan vain, kun makrolla on arvo, esim. vain kun jaksoja on tulossa lisää.',
    emailConditionalIfNotHelp: 'Päinvastoin: otetaan mukaan, kun makro on tyhjä.',
  },
};
