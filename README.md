# PlexGuide

**PlexGuide** er en selvhostet TV- og filmguide og ønskeportal for **Plex**, **Sonarr** og **Radarr**, med metadata og lokale titler fra **TMDB**. Den kjøres i Docker-containeren **`PlexGuide`**, eller direkte med Node.js.

Forsiden viser hva som kommer til serveren de neste dagene: nye episoder, premierer, sesong- og serieavslutninger og digitale filmutgivelser. **Filmer som kommer** viser filmer som venter på digital utgivelse. Under **Legg til ønske** ser brukerne populære titler som ikke finnes på serveren ennå, og kan ønske dem. Ønsker godkjennes av administrator og legges rett inn i Sonarr eller Radarr.

Docker-imaget bygges automatisk og publiseres til GitHub Container Registry: **`ghcr.io/emigrante/plexguide`**.

---

## Innhold

- [Hva kan den gjøre?](#hva-kan-den-gjøre)
- [Forutsetninger](#forutsetninger)
- [Hurtigstart](#hurtigstart)
- [Tilgang til imaget og repoet (privat)](#tilgang-til-imaget-og-repoet-privat)
- [Installasjon](#installasjon)
  - [Metode 1: Docker Compose med ferdig image (anbefalt)](#metode-1-docker-compose-med-ferdig-image-anbefalt)
  - [Metode 2: Sammen med Plex og \*arr i en eksisterende `docker-compose.yml`](#metode-2-sammen-med-plex-og-arr-i-en-eksisterende-docker-composeyml)
  - [Metode 3: Ren Docker CLI](#metode-3-ren-docker-cli)
  - [Metode 4: Portainer, Unraid eller Synology](#metode-4-portainer-unraid-eller-synology)
  - [Metode 5: Bygg imaget selv fra kildekoden](#metode-5-bygg-imaget-selv-fra-kildekoden)
  - [Metode 6: Uten Docker (Node.js)](#metode-6-uten-docker-nodejs)
- [Miljøvariabler](#miljøvariabler)
- [Lagring og data](#lagring-og-data)
- [Førstegangsoppsett](#førstegangsoppsett)
- [E-postvarsler](#e-postvarsler)
- [Webhooks og pushvarsler](#webhooks-og-pushvarsler)
- [Reverse proxy og HTTPS](#reverse-proxy-og-https)
- [Oppdatering, backup og gjenoppretting](#oppdatering-backup-og-gjenoppretting)
- [Feilsøking](#feilsøking)
- [Utvikling og nye versjoner](#utvikling-og-nye-versjoner)
- [Lisens](#lisens)

---

## Hva kan den gjøre?

**For brukerne**
- **TV- og filmguide på forsiden:** Nye episoder og digitale filmutgivelser fra Sonarr og Radarr, gruppert per dag. Guiden åpner på dagens dato. Man kan bla opp for å se de to siste dagene, og antall dager fremover settes i Adminpanelet. Kino- og Blu-ray/DVD-datoer tas ikke med, siden serveren laster ned digitale utgivelser. Hver episode og film får merker:
  - **Grønt** med dato og klokkeslett når den kom på serveren, **rødt** når den mangler eller ikke er ute ennå
  - **Seriepremiere** og **Sesongpremiere** (med egne filtre)
  - **Sesongavslutning**, **Serieavslutning** og **Midtsesongavslutning** når informasjonen finnes
  - **4K** når tittelen også ligger på en 4K-server
- **Filmer som kommer:** Filmer i Radarr som lastes ned automatisk når de kommer ut digitalt, men som ikke har dato for digital utgivelse ennå. Kinodatoen vises når den er kjent. Siden viser også filmer med digital dato etter guidens periode, og filmer som er ute digitalt, men ikke lastet ned ennå.
- **Legg til ønske:** Populære filmer og serier som *ikke* finnes på serveren, med valg mellom **Alle** (standard), **Filmer** og **Serier**. Trykk på et tema (jul, påske, halloween, valentinsdag, sommer) for å få titler for høytiden, og trykk igjen for å slå det av. **Nordisk** viser bare norske, svenske og danske titler og kan kombineres med tema og søk. Det finnes også søk etter bestemte titler.
- **Ønsker med sesongvalg og 4K:** Brukeren velger sesonger og eventuelt 4K. Sesonger som allerede er på serveren eller er ønsket, vises, men kan ikke velges på nytt.
- **Lokale titler på 5 språk:** Norsk, svensk, dansk, finsk og engelsk. Titler hentes fra TMDB i denne rekkefølgen:
  1. Offisiell tittel på valgt språk, for eksempel *Full House* → *«Under samme tak»*.
  2. Originaltittelen når tittelen er laget på det språket, for eksempel *«Norges dummeste»*. For norsk, svensk og dansk gjelder det også originaltitler på de andre skandinaviske språkene.
  3. Engelsk.

**For administrator**
- **Ønsker rett til Sonarr/Radarr:** Godkjenn under **Mine ønsker**. Tittelen legges da rett inn i Sonarr eller Radarr (vanlig eller 4K) med valgt kvalitetsprofil og rotmappe, og søk startes. Status blir *Tilgjengelig* av seg selv når filen er lastet ned.
- **Kvoter og tilgang:** Film- og seriekvote per bruker, med antall per dag, uke, måned eller år, eller ubegrenset. Avslåtte ønsker teller ikke. Velg hva hver bruker kan ønske (TV-serier, TV-serier 4K, filmer, filmer 4K) og hva nye brukere får som standard.
- **Egne 4K-servere:** Sonarr 4K og Radarr 4K i tillegg til de vanlige.
- **E-postvarsler:** Via Gmail eller egen SMTP-server. Administrator får e-post om nye ønsker. Den som ønsket får e-post når ønsket blir godkjent, avslått eller tilgjengelig, med dato for neste episode. Malene kan skrives om med makroer, også `<logo>`.
- **Tilkoblingstest før lagring:** «Test tilkobling» og «Hent profiler» bruker det som står i feltene, før noe er lagret.
- **Egen logo, favicon og fargepalett:** Fargene hentes automatisk fra logoen. Logoen vises på innloggingssiden og som et dempet vannmerke midt på alle sider, med valgfri styrke. Du kan også laste opp eget favicon og egen logo for e-post.
- **Plex-innlogging (PIN OAuth):** Brukerne logger inn med sin egen Plex-konto. Den første kontoen som logger inn på en ny installasjon blir administrator.
- **Webhooks og pushvarsler:** Hendelser fra Sonarr, Radarr og Plex. Varsler i appen og via **ntfy / UnifiedPush**.
- **Sikker lagring:** API-nøkler, passord og `X-Plex-Token` krypteres med **AES-256-GCM**. Plex-postere hentes gjennom en intern proxy, så tokenet aldri sendes til nettleseren.

---

## Forutsetninger

**Alltid:**
- En **Plex-konto** og tilgang til en **Plex Media Server**.
- **Sonarr** (serier) og/eller **Radarr** (filmer). Guiden bygges fra kalenderen deres, og godkjente ønsker legges inn der. Sonarr v4 anbefales, fordi den merker sesong- og serieavslutninger. Med Sonarr v3 hentes merkingen fra TMDB i stedet.
- En gratis **TMDB API-nøkkel** fra [themoviedb.org](https://www.themoviedb.org/settings/api). Den trengs for **Legg til ønske**, for lokale titler og for høytidslister.

**For Docker (metode 1–5):**
- Docker Engine og Docker Compose v2 (`docker --version`, `docker compose version`).
- Imaget finnes for både `amd64` (vanlige PC-er og servere) og `arm64` (Raspberry Pi 4/5, mange nyere NAS-er).

**For installasjon uten Docker (metode 6):**
- **Node.js 22.18 eller nyere** og `npm`. Serveren startes med `node server.ts`, og eldre Node-versjoner kan ikke kjøre TypeScript direkte.

**Valgfritt:**
- **Sonarr 4K** og **Radarr 4K** hvis du har egne servere for 4K-innhold.
- **Gmail** eller annen SMTP-server for e-postvarsler.
- **ntfy** (selvhostet eller `https://ntfy.sh`) for pushvarsler til mobil.

---

## Hurtigstart

For deg som har Docker og [tilgang til imaget](#tilgang-til-imaget-og-repoet-privat):

```bash
mkdir -p ~/plexguide/data && cd ~/plexguide
sudo chown 1000:1000 data
curl -fsSLO https://raw.githubusercontent.com/Emigrante/plexguide/main/docker-compose.yml   # eller lim inn filen fra metode 1
docker compose up -d
```

Åpne `http://<server-ip>:3000` og gå videre til [Førstegangsoppsett](#førstegangsoppsett).

> Så lenge repoet er privat, krever også `curl`-linjen innlogging. Det enkleste er da å lime inn `docker-compose.yml` fra [metode 1](#metode-1-docker-compose-med-ferdig-image-anbefalt) for hånd.

---

## Tilgang til imaget og repoet (privat)

Repoet er privat. Imaget på GitHub Container Registry arver det, og er derfor også privat til du eventuelt gjør det offentlig.

### Hente imaget fra ghcr.io

1. Lag et **Personal Access Token (classic)** under GitHub → *Settings → Developer settings → Personal access tokens → Tokens (classic)* med bare tilgangen **`read:packages`**.
2. Logg inn på serveren (én gang; Docker husker innloggingen):
   ```bash
   echo <token> | docker login ghcr.io -u Emigrante --password-stdin
   ```

> Vil du at hvem som helst skal kunne hente imaget uten innlogging, går du til GitHub → profilen din → *Packages → plexguide → Package settings → Change visibility → Public*. Kildekoden forblir privat.

### Klone kildekoden (bare for metode 5 og 6)

- **GitHub CLI:** `gh auth login` og deretter `git clone https://github.com/Emigrante/plexguide.git`
- **SSH-nøkkel:** legg `~/.ssh/id_ed25519.pub` inn under GitHub → *Settings → SSH and GPG keys*, og bruk `git clone git@github.com:Emigrante/plexguide.git`
- **Token:** et *fine-grained token* med *Contents: Read-only* for dette repoet, brukt som passord ved `git clone`

> Legg aldri tokens inn i `docker-compose.yml`, URL-er eller filer som committes.

---

## Installasjon

### Metode 1: Docker Compose med ferdig image (anbefalt)

Ingen kloning og ingen bygging. Docker henter det ferdige imaget fra `ghcr.io`.

1. **Logg inn på ghcr.io** (se [over](#hente-imaget-fra-ghcrio)).
2. **Lag en mappe med datamappe med riktig eier.** Containeren kjører som brukeren `node` (UID `1000`). Hvis Docker lager mappen selv, eies den av `root`, og da kan ikke PlexGuide lagre noe.
   ```bash
   mkdir -p ~/plexguide/data && cd ~/plexguide
   sudo chown 1000:1000 data
   ```
3. **Lag `docker-compose.yml`** med dette innholdet:
   ```yaml
   services:
     plexguide:
       image: ghcr.io/emigrante/plexguide:latest
       container_name: PlexGuide
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         TZ: Europe/Oslo
       volumes:
         - ./data:/app/data
       healthcheck:
         test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:3000/api/health || exit 1"]
         interval: 30s
         timeout: 5s
         retries: 3
   ```
   *(Repoet har en tilsvarende `docker-compose.yml` som også leser port og tidssone fra `.env`.)*
4. **Start containeren:**
   ```bash
   docker compose up -d
   ```
5. **Sjekk at den kjører og er frisk:**
   ```bash
   docker ps --filter name=PlexGuide
   docker logs -f PlexGuide
   ```
   `STATUS` skal vise `Up ... (healthy)` etter omtrent 30 sekunder, og loggen `PlexGuide 1.0.0 (abc1234) listening on http://0.0.0.0:3000`.
6. **Åpne portalen** på `http://<server-ip>:3000` og fortsett med [Førstegangsoppsett](#førstegangsoppsett).

**Bestemt versjon:** `latest` følger `main`. Hver push til `main` får automatisk et nytt versjonsnummer. For å låse til en versjon bruker du for eksempel `ghcr.io/emigrante/plexguide:1.0.1`, eller `:1.0` / `:1` for å følge en versjonsserie. Se [Versjonsnummer](#versjonsnummer).

---

### Metode 2: Sammen med Plex og \*arr i en eksisterende `docker-compose.yml`

Bruk denne hvis Plex, Sonarr og Radarr allerede kjører i én `docker-compose.yml`. Da kan containerne nå hverandre via containernavn.

1. **Lag datamappen** ved siden av din `docker-compose.yml`:
   ```bash
   mkdir -p plexguide-data && sudo chown 1000:1000 plexguide-data
   ```
2. **Legg til `plexguide` under `services:`**, på samme nettverk som de andre tjenestene (her `media_net`):
   ```yaml
   services:
     # ... plex, sonarr, radarr ...

     plexguide:
       image: ghcr.io/emigrante/plexguide:latest
       container_name: PlexGuide
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         TZ: Europe/Oslo
       volumes:
         - ./plexguide-data:/app/data
       networks:
         - media_net
       healthcheck:
         test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:3000/api/health || exit 1"]
         interval: 30s
         timeout: 5s
         retries: 3

   networks:
     media_net:
       driver: bridge
   ```
   > `plex`, `sonarr` og `radarr` må også ha `networks: [media_net]`. Finnes nettverket fra før, bruk `external: true` i stedet for `driver: bridge`.
3. **Start bare PlexGuide:**
   ```bash
   docker compose up -d plexguide
   ```
4. **Bruk interne adresser** i Adminpanelet:

   | Tjeneste | Adresse |
   | --- | --- |
   | Plex | `http://plex:32400` |
   | Sonarr | `http://sonarr:8989` |
   | Radarr | `http://radarr:7878` |

   Navnene må stemme med tjenestenavnene i din `docker-compose.yml`.

---

### Metode 3: Ren Docker CLI

```bash
mkdir -p ~/plexguide/data && sudo chown 1000:1000 ~/plexguide/data

docker run -d \
  --name PlexGuide \
  --restart unless-stopped \
  -p 3000:3000 \
  -e TZ=Europe/Oslo \
  -v ~/plexguide/data:/app/data \
  ghcr.io/emigrante/plexguide:latest
```

Legg til `--network media_net` hvis Plex og \*arr kjører på et eget Docker-nettverk. Se loggen med `docker logs -f PlexGuide`.

---

### Metode 4: Portainer, Unraid eller Synology

1. **Legg inn ghcr.io som registry** (bare mens imaget er privat):
   - Portainer: *Registries → Add registry → Custom registry*, URL `ghcr.io`, brukernavn `Emigrante`, passord = tokenet med `read:packages`.
   - Synology Container Manager: *Registry → Settings → Add*, URL `https://ghcr.io`, samme brukernavn og token.
   - Unraid: logg inn én gang via terminalen med `docker login ghcr.io` (se [over](#hente-imaget-fra-ghcrio)).
2. **Lag en datamappe** med riktig eier, for eksempel `/volume1/docker/plexguide/data` (Synology) eller `/mnt/user/appdata/plexguide` (Unraid):
   ```bash
   sudo chown 1000:1000 /volume1/docker/plexguide/data
   ```
3. **Lag en ny stack/prosjekt** (Portainer: *Stacks → Add stack → Web editor*, Synology: *Container Manager → Project → Create*) og lim inn YAML-en fra [metode 1](#metode-1-docker-compose-med-ferdig-image-anbefalt). Bytt `./data` i `volumes` til mappen fra steg 2.
4. **Deploy** og åpne `http://<nas-ip>:3000`.

Oppdatering i Portainer: åpne stacken og velg *Update the stack* med *Re-pull image* slått på.

---

### Metode 5: Bygg imaget selv fra kildekoden

For deg som vil endre koden eller ikke bruke ghcr.io.

```bash
git clone https://github.com/Emigrante/plexguide.git
cd plexguide
mkdir -p data && sudo chown 1000:1000 data
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

`docker-compose.build.yml` bytter imaget fra ghcr.io ut med et som bygges lokalt (`plexguide:local`). Første bygg tar noen minutter. Oppdater med `git pull` og samme kommando.

---

### Metode 6: Uten Docker (Node.js)

1. **Sjekk Node-versjonen** (må være 22.18 eller nyere): `node -v`
2. **Klon, installer og bygg:**
   ```bash
   git clone https://github.com/Emigrante/plexguide.git
   cd plexguide
   npm ci
   npm run build
   ```
3. **Start serveren i produksjonsmodus:**

   Linux / macOS:
   ```bash
   NODE_ENV=production PORT=3000 TZ=Europe/Oslo npm start
   ```
   Windows (PowerShell):
   ```powershell
   $env:NODE_ENV = "production"; $env:PORT = "3000"; npm start
   ```
   Innstillinger kan også legges i en `.env`-fil i prosjektmappen (`cp .env.example .env`). Den leses automatisk.

   > `NODE_ENV=production` er viktig. Uten den starter serveren med demodata og demobrukere i stedet for en tom installasjon.

4. *(Valgfritt, Linux)* **Kjør som tjeneste med `systemd`.** Opprett `/etc/systemd/system/plexguide.service`:
   ```ini
   [Unit]
   Description=PlexGuide
   After=network-online.target
   Wants=network-online.target

   [Service]
   Type=simple
   User=plexguide
   WorkingDirectory=/opt/plexguide
   Environment=NODE_ENV=production
   Environment=PORT=3000
   Environment=TZ=Europe/Oslo
   ExecStart=/usr/bin/npm start
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```
   ```bash
   sudo useradd --system --home /opt/plexguide plexguide
   sudo chown -R plexguide:plexguide /opt/plexguide
   sudo systemctl daemon-reload
   sudo systemctl enable --now plexguide
   sudo journalctl -u plexguide -f
   ```

---

## Miljøvariabler

Alle er valgfrie. Med Docker Compose settes de i `.env` ved siden av `docker-compose.yml` (se `.env.example`).

| Variabel | Standard | Beskrivelse |
| --- | --- | --- |
| `PORT` | `3000` | Med Compose: porten på vertsmaskinen. Uten Docker: porten serveren lytter på. |
| `TZ` | `Europe/Oslo` | Tidssone for guiden, logger, e-post og datoer. |
| `PLEXGUIDE_TAG` | `latest` | Hvilken versjon av imaget `docker-compose.yml` henter, for eksempel `1.2.0`. |
| `NODE_ENV` | `production` i Docker | Må være `production` ved vanlig drift. Uten den starter en ny installasjon med demodata. |
| `SESSION_SECRET` | *(generert)* | Krypteringsnøkkel for lagrede API-nøkler og passord. Står den tom, lages en tilfeldig nøkkel i `data/.instance-secret`. **Endres den senere, kan lagrede nøkler ikke lenger leses.** |
| `PLEX_CLIENT_ID` | *(generert)* | Unik `X-Plex-Client-Identifier` for installasjonen. Genereres som UUID hvis den står tom. |
| `DEMO_SEED` | `false` | `true` gir demodata også i produksjonsmodus. Gjelder bare første oppstart, når `data/store.json` ikke finnes. |

---

## Lagring og data

All tilstand ligger i datamappen: `/app/data` i containeren, som er montert til `./data` på vertsmaskinen.

| Fil | Innhold |
| --- | --- |
| `store.json` | Brukere, ønsker, kvoter, krypterte API-nøkler og passord, e-postmaler, logoer, fargepalett og innstillinger. |
| `.instance-secret` | Den automatisk genererte krypteringsnøkkelen. **Ta alltid backup av denne sammen med `store.json`.** Uten den kan lagrede nøkler ikke dekrypteres. |

Data fra eldre versjoner oppgraderes automatisk ved oppstart.

---

## Førstegangsoppsett

1. **Åpne portalen** på `http://<server-ip>:3000` (eller domenet ditt).
2. **Logg inn med Plex.** Klikk **Logg inn med Plex** og godkjenn i vinduet som åpnes. Den **første** kontoen som logger inn blir administrator, med ubegrenset kvote og full tilgang.
3. **Velg Plex-server.** Gå til **Adminpanel → Integrasjoner**. Under *Plex Media Server* vises serverne på kontoen din. Velg en adresse (`[Lokal LAN]`, `[Ekstern]` eller `[Relay]`) og klikk **Velg denne**, eller skriv inn URL (for eksempel `http://plex:32400`) og `X-Plex-Token` manuelt.
4. **Legg inn TMDB-nøkkel.** Lag en gratis konto på [themoviedb.org](https://www.themoviedb.org/signup) og hent nøkkelen under *Innstillinger → API*. Både den korte *API Key* og den lange *API Read Access Token* virker. Lim den inn under **TMDB**, klikk **Test tilkobling**, kryss av for **Aktiv**.
5. **Koble til Sonarr og Radarr.** Fyll inn URL og API-nøkkel (*Settings → General → Security → API Key*), klikk **Test tilkobling** og **Hent profiler**, og velg kvalitetsprofil og rotmappe (eller la stå på *Automatisk*). Har du egne 4K-servere, legger du dem inn under **Sonarr 4K** og **Radarr 4K** på samme måte. Klikk **Lagre konfigurasjon**.
6. **Velg språk, klokke, guide og standarder.** Under **Adminpanel → Innstillinger** velger du systemspråk, 24- eller 12-timers klokke, hvor mange dager frem guiden skal vise, og standardkvote og standardtilgang for nye brukere. Kvoter og tilgang per bruker endres under **Plex-brukere**.
7. *(Valgfritt)* **Sett opp e-post.** Se [E-postvarsler](#e-postvarsler).
8. **Tilpass utseendet** under **Logo & Fargepalett**: navn, logo, vannmerke, favicon og e-postlogo.
9. **Inviter brukere.** Alle med tilgang til Plex-serveren din kan nå åpne samme adresse og logge inn med sin egen Plex-konto.

**Slik fungerer et ønske:** Brukeren åpner **Legg til ønske**, velger en tittel, eventuelt sesonger og 4K, og klikker **Send ønske**. Administrator får e-post (hvis det er satt opp), ser ønsket under **Mine ønsker** og klikker **Godkjenn** eller **Avslå**. Ved godkjenning åpnes et vindu der du velger mappen tittelen skal lagres i (med ledig plass per mappe, og varsel ved lite plass), kvalitetsprofil og eventuelle tagger fra Sonarr/Radarr. Finnes tittelen der fra før, legges de valgte taggene til de den allerede har. Tittelen legges da inn i Sonarr/Radarr og søk startes. Hvis Sonarr/Radarr avviser den, vises feilmeldingen, og ønsket kan prøves igjen. Når filen er lastet ned, blir status **Tilgjengelig**, via webhook eller automatisk sjekk hvert 10. minutt, og brukeren får beskjed.

---

## E-postvarsler

Under **Adminpanel → E-post** settes e-post opp. Det sendes fire typer e-post, og hver av dem kan slås av og på:

| Hendelse | Mottaker |
| --- | --- |
| Nytt ønske | Administrator. Bruker adressene i *Administrator-mottakere*, eller e-postadressen til alle administratorer hvis feltet står tomt. |
| Ønske godkjent | Den som ønsket |
| Ønske avslått | Den som ønsket |
| Ønske tilgjengelig | Den som ønsket |

Brukernes adresse er e-postadressen på Plex-kontoen deres.

### Gmail
1. Slå på **totrinnsbekreftelse** på Google-kontoen.
2. Lag et **app-passord** på [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Velg **Gmail**, og fyll inn Gmail-adressen og app-passordet. Det vanlige passordet virker ikke. Serveren `smtp.gmail.com:465` brukes automatisk.

### Egen SMTP-server
Velg **Egen SMTP-server**, og fyll inn server, port, sikkerhet, brukernavn, passord og avsenderadresse. Vanlige kombinasjoner er *STARTTLS* på port 587 og *SSL/TLS* på port 465.

Bruk **Send testepost** for å sjekke innstillingene før du lagrer.

> **Viktig:** Testeposten bruker det som står i feltene, også før du har lagret. Varslene om ønsker sendes derimot bare når **Send e-post** er huket av og du har trykket **Lagre e-postinnstillinger**. E-postfanen viser et varsel så lenge e-post er slått av, og under **Systemlogg** står det hvorfor en e-post eventuelt ikke ble sendt.

### Maler og makroer
Emne og innhold for hver e-post kan skrives om. `<logo>` setter inn e-postlogoen som et bilde i e-posten. Uten egen e-postlogo brukes hovedlogoen, så sant den ikke er SVG. Makroer skrives som `<navn>` og byttes ut med verdier for ønsket, for eksempel `<brukernavn>`, `<tittel>`, `<sesonger>`, `<utgivelsesdato>`, `<tilgjengelige_episoder>`, `<neste_episode>` og `<tid_for_neste_episode>`. Hele listen står ved siden av malen, og et klikk setter makroen inn der markøren står.

Tekst kan vises bare når en makro har en verdi:

```
<hvis:neste_episode>Neste episode, <neste_episode>, kommer <tid_for_neste_episode>.</hvis>
<hvisikke:neste_episode>Alle episodene er ute.</hvisikke>
```

For serier er `<neste_episode>` tom når alle episodene er sluppet, eller når resten av sesongen slippes samme dag. Da forsvinner `<hvis:…>`-blokken automatisk.

**Send test av denne malen** sender malen fylt ut med eksempeldata.

> Dato og klokkeslett i e-post følger tidssonen til serveren. Sett `TZ` (for eksempel `Europe/Oslo`) i `.env` eller `docker-compose.yml`.

---

## Webhooks og pushvarsler

Gå til **Adminpanel → Webhooks & Push**. Der vises de ferdige URL-ene, og du kan sette en **Webhook Secret** og et **ntfy-topic**.

Formatet er:

```
http(s)://<din-adresse>/api/webhooks/<kilde>
```

| Kilde | URL-slutt | Hvor den legges inn |
| --- | --- | --- |
| Sonarr | `/api/webhooks/sonarr` | *Settings → Connect → + → Webhook* |
| Radarr | `/api/webhooks/radarr` | *Settings → Connect → + → Webhook* |
| Plex | `/api/webhooks/plex` | *Plex → Settings → Webhooks* (krever Plex Pass) |

**Webhook Secret er påkrevd.** Kall uten riktig hemmelighet avvises med `401`. En ny installasjon får en tilfeldig hemmelighet som ikke vises i klartekst, så:

1. Skriv inn din egen hemmelighet i feltet **Webhook Secret** og lagre. Lag gjerne en tilfeldig en med `openssl rand -hex 16`.
2. Send den med hvert kall, enten som header `x-webhook-secret: <hemmelighet>` eller ved å legge `?secret=<hemmelighet>` på slutten av URL-en.

Sonarr/Radarr-webhooks oppdaterer ønsker til *Laster ned* (`Grab`) og *Tilgjengelig* (`Download`), og guiden oppdateres med en gang. Uten webhooks skjer det samme ved automatisk sjekk hvert 10. minutt.

Plex kan ikke sende egne headere, så bruk `?secret=` der, for eksempel:
```
https://media.dittdomene.no/api/webhooks/plex?secret=<hemmelighet>
```

Webhook-tjenesten må kunne nå PlexGuide. Kjører alt i samme Docker-nettverk, bruk `http://PlexGuide:3000/api/webhooks/...` eller tjenestenavnet `http://plexguide:3000/...`.

---

## Reverse proxy og HTTPS

Skal portalen brukes utenfor hjemmenettet, bør den ligge bak en reverse proxy med HTTPS.

### Caddy
```caddyfile
media.dittdomene.no {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

### Nginx
```nginx
server {
    listen 443 ssl http2;
    server_name media.dittdomene.no;

    # ssl_certificate og ssl_certificate_key settes her (f.eks. fra Certbot)

    client_max_body_size 10M;   # gir plass til logo-opplasting

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Traefik (labels på `plexguide`-tjenesten)
```yaml
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.plexguide.rule=Host(`media.dittdomene.no`)"
      - "traefik.http.routers.plexguide.entrypoints=websecure"
      - "traefik.http.routers.plexguide.tls.certresolver=letsencrypt"
      - "traefik.http.services.plexguide.loadbalancer.server.port=3000"
```

---

## Oppdatering, backup og gjenoppretting

### Oppdatere

Nye versjoner publiseres automatisk til ghcr.io når `main` oppdateres. Docker sjekker ikke selv om det finnes en nyere versjon: `docker compose up -d` bruker imaget som allerede er lastet ned. For å oppdatere kjører du på serveren:

```bash
cd ~/plexguide
docker compose pull
docker compose up -d
docker image prune -f   # valgfritt: fjern gamle image-versjoner
```
Data i `./data` beholdes, og eldre data oppgraderes automatisk ved oppstart.

> Vil du ha automatiske oppdateringer, kan du bruke [Watchtower](https://containrrr.dev/watchtower/). Det følger med på `latest` og bytter containeren når et nytt image er publisert.

Bygger du selv (metode 5): `git pull` og `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build`.

Uten Docker:
```bash
git pull
npm ci
npm run build
sudo systemctl restart plexguide
```

### Backup
```bash
docker compose stop
tar -czf plexguide-backup-$(date +%F).tar.gz data
docker compose start
```
Arkivet inneholder både `store.json` og `.instance-secret`.

### Gjenoppretting
```bash
docker compose down
tar -xzf plexguide-backup-ÅÅÅÅ-MM-DD.tar.gz
sudo chown -R 1000:1000 data
docker compose up -d
```

### Starte helt på nytt
Stopp containeren, slett innholdet i `./data` og start igjen. Neste Plex-innlogging blir ny administrator.
```bash
docker compose down
rm -rf data/* data/.instance-secret
docker compose up -d
```

---

## Feilsøking

| Problem | Løsning |
| --- | --- |
| `docker compose pull` gir `denied` eller `unauthorized` | Imaget er privat. Logg inn med `docker login ghcr.io` og et token med `read:packages`, se [Tilgang til imaget](#tilgang-til-imaget-og-repoet-privat). |
| `no matching manifest for linux/arm/v7` | Imaget finnes for `amd64` og `arm64`. Eldre 32-bits ARM (Raspberry Pi 2/3 med 32-bits OS) støttes ikke; bruk et 64-bits OS. |
| `git clone` ber om passord eller gir `Repository not found` | Repoet er privat. Se [Tilgang til imaget og repoet](#tilgang-til-imaget-og-repoet-privat). |
| Containeren starter på nytt hele tiden, eller loggen viser `EACCES` | Datamappen eies av `root`. Kjør `sudo chown -R 1000:1000 data` og `docker compose restart`. |
| `port is already allocated` / `EADDRINUSE` | Port 3000 er i bruk. Sett `PORT=3001` (eller en annen ledig port) i `.env` og kjør `docker compose up -d`. |
| Får ikke kontakt med Plex, Sonarr eller Radarr fra containeren | `localhost` inne i containeren er containeren selv. Bruk vertens LAN-IP (f.eks. `http://192.168.1.50:32400`), eller legg tjenestene i samme Docker-nettverk ([metode 2](#metode-2-sammen-med-plex-og-arr-i-en-eksisterende-docker-composeyml)). |
| Plex-innloggingen åpner ikke noe vindu | Nettleseren blokkerer popup-vinduer. Tillat popups for adressen og prøv igjen. |
| Portalen viser demotitler og brukeren `henrik_admin` | Installasjonen ble startet uten `NODE_ENV=production`, eller med `DEMO_SEED=true`. Stopp, tøm `data/` og start på nytt med riktig innstilling. |
| Lagrede API-nøkler virker ikke etter flytting eller gjenoppretting | `.instance-secret` mangler, eller `SESSION_SECRET` er endret. Gjenopprett filen fra backup, eller legg inn nøklene på nytt. |
| Webhooks gir `401 Ugyldig webhook-hemmelighet` | Hemmeligheten mangler eller er feil. Sett din egen under **Adminpanel → Webhooks & Push** og send den med som beskrevet i [Webhooks og pushvarsler](#webhooks-og-pushvarsler). |
| Serveren stopper med `Kunne ikke lese eller opprette krypteringsnøkkelen` | Datamappen er ikke skrivbar. Kjør `sudo chown -R 1000:1000 data` (Docker) eller gi tjenestebrukeren eierskap til mappen. |
| `npm start` feiler med `Unknown file extension ".ts"` | Node er eldre enn 22.18. Oppgrader Node. |

Nyttige kommandoer:
```bash
docker logs -f PlexGuide              # sanntidslogg
docker ps --filter name=PlexGuide     # status og helse
docker exec -it PlexGuide sh          # skall inne i containeren
curl http://localhost:3000/api/health # helsesjekk
```

---

## Utvikling og nye versjoner

Daglig utvikling skjer på branchen `utvikling`. Den merges inn i `main` når endringene er testet.

```bash
git checkout utvikling
npm install
npm run dev
```

`npm run dev` starter serveren med Vite og automatisk omlasting på `http://localhost:3000`. I utviklingsmodus startes en ny installasjon med demodata og innlogget testbruker, så du kan klikke rundt uten Plex. Guiden viser demodata så lenge Sonarr og Radarr ikke er satt opp.

| Kommando | Hva den gjør |
| --- | --- |
| `npm run dev` | Utviklingsserver med demodata og hot reload. |
| `npm run lint` | Typesjekk med TypeScript. |
| `npm run build` | Bygger webgrensesnittet til `dist/`. |
| `npm start` | Starter serveren (bruk `NODE_ENV=production` for produksjon). |

> Utviklingsserveren og produksjon bruker samme `data/`-mappe når de kjøres fra samme katalog. Slett `data/` før du tester en ren produksjonsinstallasjon lokalt.

### Publisere til `main` og ghcr.io

```bash
git checkout main
git merge utvikling
git push
git checkout utvikling
```

Hver push til `main` starter GitHub Actions-workflowen **Docker image** (`.github/workflows/docker-publish.yml`). Den gjør dette:

1. **Øker versjonen automatisk.** Siste tall i forrige versjon økes (`v1.0.0` → `v1.0.1` → `v1.0.2` …), og den nye versjonen lagres som en tag på GitHub.
2. **Bygger imaget** for `amd64` og `arm64`, med versjon, commit og byggedato bakt inn.
3. **Publiserer** det som `ghcr.io/emigrante/plexguide:latest`, `:1.0.1`, `:1.0` og `:1`.

Byggingen tar noen minutter og kan følges under *Actions* på GitHub. Der kan workflowen også startes for hånd (*Run workflow*). Det bygger dagens versjon på nytt uten å øke nummeret.

### Versjonsnummer

Versjonen som kjører vises nederst i **Adminpanelet**, for eksempel `PlexGuide v1.0.1 · commit 1a2b3c4 · bygget 1. des. 2026`, og i `/api/health`:

```bash
curl http://localhost:3000/api/health
# {"status":"ok", "version":"1.0.1", "commit":"1a2b3c4", "buildDate":"2026-12-01T00:20:00Z", ...}
```

Commit-ID-en lenker til endringen på GitHub, så du ser nøyaktig hvilken kode serveren kjører.

**Større versjonshopp:** Øk `"version"` i `package.json` på `utvikling`, for eksempel `1.1.0` eller `2.0.0`, og slå sammen med `main` som vanlig. Neste push bruker da det nummeret, og deretter fortsetter økningen derfra (`1.1.1`, `1.1.2` …). Et lavere nummer i `package.json` enn siste versjon ignoreres, så versjonen går aldri bakover.

**Egen versjon for hånd:** Du kan også lage en tag selv (`git tag v1.2.0` og `git push origin v1.2.0`). Da brukes den, og `main` får ikke en ekstra automatisk versjon for samme commit.

**Låse serveren til en versjon:** Sett `PLEXGUIDE_TAG=1.0.1` i `.env` ved siden av `docker-compose.yml`. Med `PLEXGUIDE_TAG=1.0` får du feilrettinger (`1.0.x`) automatisk når du kjører `docker compose pull`, men ikke nye minorversjoner.

> Kjører du fra kildekoden, viser appen versjonen i `package.json` og «kjører fra kildekode» i stedet for byggedato.

---

## Lisens

PlexGuide er laget av **Emigrante** og lisensiert under [MIT-lisensen](LICENSE).

Copyright (c) 2025 Emigrante
