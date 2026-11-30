# PlexGuide (MediaNexus)

**MediaNexus** er en selvhostet TV- og filmguide og ønskeportal for **Plex**, **Sonarr** og **Radarr**, med metadata og lokale titler fra **TMDB**. Den kjøres i Docker-containeren **`PlexGuide`**, eller direkte med Node.js.

Forsiden viser hva som kommer til serveren de neste dagene: nye episoder, premierer, sesong- og serieavslutninger og filmutgivelser. Under **Legg til ønske** ser brukerne populære titler som ikke finnes på serveren ennå, og kan ønske dem. Ønsker godkjennes av administrator og legges rett inn i Sonarr eller Radarr.

---

## Innhold

- [Hva kan den gjøre?](#hva-kan-den-gjøre)
- [Forutsetninger](#forutsetninger)
- [Hurtigstart](#hurtigstart)
- [Tilgang til repoet (privat)](#tilgang-til-repoet-privat)
- [Installasjon](#installasjon)
  - [Metode 1: Docker Compose (anbefalt)](#metode-1-docker-compose-anbefalt)
  - [Metode 2: Sammen med Plex og \*arr i en eksisterende `docker-compose.yml`](#metode-2-sammen-med-plex-og-arr-i-en-eksisterende-docker-composeyml)
  - [Metode 3: Ren Docker CLI](#metode-3-ren-docker-cli)
  - [Metode 4: Portainer, Unraid eller Synology](#metode-4-portainer-unraid-eller-synology)
  - [Metode 5: Uten Docker (Node.js)](#metode-5-uten-docker-nodejs)
- [Miljøvariabler](#miljøvariabler)
- [Lagring og data](#lagring-og-data)
- [Førstegangsoppsett](#førstegangsoppsett)
- [E-postvarsler](#e-postvarsler)
- [Webhooks og pushvarsler](#webhooks-og-pushvarsler)
- [Reverse proxy og HTTPS](#reverse-proxy-og-https)
- [Oppdatering, backup og gjenoppretting](#oppdatering-backup-og-gjenoppretting)
- [Feilsøking](#feilsøking)
- [Utvikling](#utvikling)

---

## Hva kan den gjøre?

- **TV- og filmguide på forsiden:** Viser nye episoder og digitale filmutgivelser fra Sonarr og Radarr de neste dagene (kino- og Blu-ray/DVD-datoer tas ikke med) (antall dager settes i Adminpanelet), gruppert per dag. Hver episode og film får merker:
  - **Seriepremiere** og **Sesongpremiere** (med egne filtre)
  - **Sesongavslutning**, **Serieavslutning** og **Midtsesongavslutning** når informasjonen finnes
  - **4K** når tittelen også ligger på en 4K-server, og **Lastet ned** når filen er på plass
- **Legg til ønske:** Viser populære filmer og serier som *ikke* finnes på serveren, med valg mellom Alle (standard), Filmer og Serier. Trykk på et tema (jul, påske, halloween, valentinsdag, sommer) for å få titler for høytiden; trykk igjen for å gå tilbake til generelt populære titler. **Nordisk** viser bare norske, svenske og danske filmer og serier, og kan kombineres med et tema (for eksempel nordiske julefilmer) og med søk. Det finnes også søk etter bestemte titler.
- **Filmer som kommer:** Filmer i Radarr som lastes ned automatisk når de kommer ut digitalt, men som ikke har dato for digital utgivelse ennå. Kinodatoen vises når den er kjent. Siden viser også filmer med digital dato etter guidens periode, og filmer som er ute digitalt men ikke lastet ned ennå.
- **Ønsker rett til Sonarr/Radarr:** Brukeren velger sesonger og eventuelt 4K. Administrator godkjenner under **Mine ønsker**, og tittelen legges da rett inn i Sonarr eller Radarr (vanlig eller 4K) med valgt kvalitetsprofil og rotmappe, og søk startes. Status oppdateres automatisk til *Tilgjengelig* når filen er lastet ned.
- **Kvoter og tilgang:** Hver bruker har egen film- og seriekvote med antall per dag, uke, måned eller år, eller ubegrenset. Avslåtte ønsker teller ikke. Administrator velger hva hver bruker kan ønske (TV-serier, TV-serier 4K, filmer, filmer 4K) og hva nye brukere får som standard.
- **Valg av sesonger:** Ved ønske om en serie velges sesongene. Sesonger som allerede er på serveren eller allerede er ønsket vises, men kan ikke velges på nytt.
- **E-postvarsler:** Via Gmail eller egen SMTP-server. Administrator får e-post om nye ønsker. Den som ønsket får e-post når ønsket blir godkjent, avslått eller tilgjengelig, med når neste episode kommer. Malene kan skrives om med makroer.
- **Egne 4K-servere:** Sonarr 4K og Radarr 4K kan legges inn i tillegg til de vanlige.
- **5 språk med lokale titler:** Norsk, svensk, dansk, finsk og engelsk. Administrator velger systemspråket, og hver bruker kan velge sitt eget. Film- og serietitler vises med offisiell tittel på valgt språk når TMDB har en oversettelse (for eksempel *Full House* → *«Under samme tak»* på norsk). Ellers brukes engelsk tittel.
- **Plex-innlogging (PIN OAuth):** Brukerne logger inn med sin egen Plex-konto via `app.plex.tv`. De som har tilgang til administratorens Plex-server slipper inn uten eget passord.
- **Første innlogging blir administrator:** En ny installasjon er ikke knyttet til noen. Den første Plex-kontoen som logger inn blir administrator og kobler portalen til sin egen Plex-server.
- **Egen logo, favicon og fargepalett:** Last opp en logo (`PNG`, `SVG`, `JPG` eller `WebP`), så hentes farger ut automatisk og brukes i hele grensesnittet, i `/api/branding` og på innloggingssiden. Under **Logo & Fargepalett** kan du også laste opp et eget favicon (`.ico`, `.png` eller `.svg`) og en egen logo for e-post (`PNG`, `JPG` eller `GIF`), som settes inn med makroen `<logo>`.
- **Webhooks og pushvarsler:** Tar imot hendelser fra Sonarr, Radarr og Plex, og varsler i appen og via **ntfy / UnifiedPush** når et ønske blir godkjent og når tittelen er klar.
- **Sikker lagring:** API-nøkler og `X-Plex-Token` krypteres med **AES-256-GCM**. Plex-postere hentes gjennom en intern proxy (`/api/plex/thumb`), så tokenet aldri sendes til nettleseren.

---

## Forutsetninger

**Alltid:**
- En **Plex-konto** og tilgang til en **Plex Media Server**.
- Lesetilgang til GitHub-repoet `Emigrante/plexguide` (se [Tilgang til repoet](#tilgang-til-repoet-privat)).

**For Docker (metode 1–4):**
- Docker Engine og Docker Compose v2. Sjekk med:
  ```bash
  docker --version
  docker compose version
  ```

**For installasjon uten Docker (metode 5):**
- **Node.js 22.18 eller nyere** og `npm`. Serveren startes med `node server.ts`, og eldre Node-versjoner kan ikke kjøre TypeScript direkte. Sjekk med:
  ```bash
  node -v
  ```

**For guiden og ønsker:**
- **Sonarr** (serier) og/eller **Radarr** (filmer). Guiden bygges fra kalenderen deres, og godkjente ønsker legges inn der. Sonarr v4 anbefales, fordi den merker sesong- og serieavslutninger. Med Sonarr v3 hentes merkingen fra TMDB i stedet.
- En gratis **TMDB API-nøkkel** fra [themoviedb.org](https://www.themoviedb.org/settings/api). Den trengs for **Legg til ønske**, for lokale titler på valgt språk og for høytidslister.

**Valgfritt:**
- **Sonarr 4K** og **Radarr 4K** hvis du har egne servere for 4K-innhold.
- **ntfy** (selvhostet eller `https://ntfy.sh`) for pushvarsler til mobil.

---

## Hurtigstart

For deg som har Docker og GitHub-tilgang på plass fra før:

```bash
git clone https://github.com/Emigrante/plexguide.git
cd plexguide
mkdir -p data && sudo chown 1000:1000 data
docker compose up -d --build
```

Åpne `http://<server-ip>:3000` og gå videre til [Førstegangsoppsett](#førstegangsoppsett).

---

## Tilgang til repoet (privat)

Repoet er privat, så `git clone` krever at du er logget inn på GitHub. Velg én av disse måtene på serveren:

**A. GitHub CLI (enklest):**
```bash
gh auth login        # velg GitHub.com → HTTPS → logg inn i nettleseren
git clone https://github.com/Emigrante/plexguide.git
```

**B. SSH-nøkkel:**
```bash
ssh-keygen -t ed25519 -C "plexguide-server"
cat ~/.ssh/id_ed25519.pub   # legg denne inn under GitHub → Settings → SSH and GPG keys
git clone git@github.com:Emigrante/plexguide.git
```

**C. Personal Access Token:**
Lag et token under GitHub → Settings → Developer settings → *Fine-grained tokens* med lesetilgang (*Contents: Read-only*) til bare dette repoet. Bruk tokenet som passord når `git clone` spør.

> Legg aldri tokenet inn i `docker-compose.yml`, URL-er eller filer som committes.

---

## Installasjon

### Metode 1: Docker Compose (anbefalt)

PlexGuide kjører som en egen, isolert container.

1. **Klon repoet** (se [Tilgang til repoet](#tilgang-til-repoet-privat)):
   ```bash
   git clone https://github.com/Emigrante/plexguide.git
   cd plexguide
   ```
2. **Opprett datamappen med riktig eier.** Containeren kjører som brukeren `node` (UID `1000`). Hvis Docker lager mappen selv, eies den av `root`, og da kan ikke PlexGuide lagre noe.
   ```bash
   mkdir -p data
   sudo chown 1000:1000 data
   ```
3. *(Valgfritt)* **Endre port eller tidssone** ved å lage en `.env`-fil:
   ```bash
   cp .env.example .env
   nano .env
   ```
   Du trenger ikke fylle ut `SESSION_SECRET` eller `PLEX_CLIENT_ID`. De genereres automatisk ved første oppstart.
4. **Bygg og start containeren:**
   ```bash
   docker compose up -d --build
   ```
   Første bygg tar noen minutter.
5. **Sjekk at containeren kjører og er frisk:**
   ```bash
   docker ps --filter name=PlexGuide
   ```
   Kolonnen `STATUS` skal vise `Up ... (healthy)` etter omtrent 30 sekunder. Se loggen med:
   ```bash
   docker logs -f PlexGuide
   ```
   Der skal du se `MediaNexus server listening on http://0.0.0.0:3000`.
6. **Åpne portalen** på `http://<server-ip>:3000` og fortsett med [Førstegangsoppsett](#førstegangsoppsett).

---

### Metode 2: Sammen med Plex og \*arr i en eksisterende `docker-compose.yml`

Bruk denne hvis Plex, Sonarr og Radarr allerede kjører i én `docker-compose.yml`. Da kan containerne nå hverandre via containernavn.

1. **Klon repoet** i en undermappe ved siden av din eksisterende `docker-compose.yml`:
   ```bash
   cd /opt/docker
   git clone https://github.com/Emigrante/plexguide.git
   mkdir -p plexguide-data && sudo chown 1000:1000 plexguide-data
   ```
2. **Legg til `plexguide` under `services:`** i din `docker-compose.yml`, på samme nettverk som de andre tjenestene (her `media_net`):
   ```yaml
   services:
     # ... plex, sonarr, radarr ...

     plexguide:
       build:
         context: ./plexguide
         dockerfile: Dockerfile
       image: plexguide:latest
       container_name: PlexGuide
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         PORT: 3000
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
3. **Bygg og start bare PlexGuide:**
   ```bash
   docker compose up -d --build plexguide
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

For deg som vil bruke `docker`-kommandoer uten Compose.

1. **Klon repoet:**
   ```bash
   git clone https://github.com/Emigrante/plexguide.git
   cd plexguide
   ```
2. **Bygg imaget:**
   ```bash
   docker build -t plexguide:latest .
   ```
3. **Opprett datamappen og start containeren:**
   ```bash
   mkdir -p data && sudo chown 1000:1000 data

   docker run -d \
     --name PlexGuide \
     --restart unless-stopped \
     -p 3000:3000 \
     -e TZ=Europe/Oslo \
     -v "$(pwd)/data:/app/data" \
     plexguide:latest
   ```
   Legg til `--network media_net` hvis Plex og \*arr kjører på et eget Docker-nettverk.
4. **Sjekk loggen:**
   ```bash
   docker logs -f PlexGuide
   ```

---

### Metode 4: Portainer, Unraid eller Synology

Fordi repoet er privat, er det enklest å bygge imaget på serveren først og la Portainer / Container Manager bruke det ferdige imaget.

1. **Bygg imaget via SSH på NAS-en/serveren** (som i metode 3, steg 1–2):
   ```bash
   git clone https://github.com/Emigrante/plexguide.git
   cd plexguide
   docker build -t plexguide:latest .
   ```
2. **Opprett en datamappe** og gi den riktig eier, for eksempel:
   - Synology: `/volume1/docker/plexguide/data`
   - Unraid: `/mnt/user/appdata/plexguide`
   ```bash
   sudo chown 1000:1000 /volume1/docker/plexguide/data
   ```
3. **Lag en ny stack/prosjekt** (Portainer: *Stacks → Add stack → Web editor*, Synology: *Container Manager → Project → Create*) og lim inn:
   ```yaml
   services:
     plexguide:
       image: plexguide:latest
       container_name: PlexGuide
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         TZ: Europe/Oslo
       volumes:
         - /volume1/docker/plexguide/data:/app/data
   ```
   Bytt stien i `volumes` til mappen fra steg 2.
4. **Deploy** og åpne `http://<nas-ip>:3000`.

> Vil du heller bruke Portainers *Repository*-modus direkte mot GitHub, må du slå på *Authentication* og oppgi GitHub-brukernavn og et Personal Access Token med lesetilgang.

---

### Metode 5: Uten Docker (Node.js)

1. **Sjekk Node-versjonen** (må være 22.18 eller nyere):
   ```bash
   node -v
   ```
2. **Klon og installer avhengigheter:**
   ```bash
   git clone https://github.com/Emigrante/plexguide.git
   cd plexguide
   npm ci
   ```
3. **Bygg webgrensesnittet:**
   ```bash
   npm run build
   ```
4. **Start serveren i produksjonsmodus:**

   Linux / macOS:
   ```bash
   NODE_ENV=production PORT=3000 npm start
   ```
   Windows (PowerShell):
   ```powershell
   $env:NODE_ENV = "production"; $env:PORT = "3000"; npm start
   ```
   Innstillinger kan også legges i en `.env`-fil i prosjektmappen (`cp .env.example .env`). Den leses automatisk.

   > `NODE_ENV=production` er viktig. Uten den starter serveren med demodata og demobrukere i stedet for en tom installasjon.

5. *(Valgfritt, Linux)* **Kjør som tjeneste med `systemd`.** Opprett `/etc/systemd/system/plexguide.service`:
   ```ini
   [Unit]
   Description=PlexGuide (MediaNexus)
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
   Opprett brukeren, gi den eierskap til mappen og start tjenesten:
   ```bash
   sudo useradd --system --home /opt/plexguide plexguide
   sudo chown -R plexguide:plexguide /opt/plexguide
   sudo systemctl daemon-reload
   sudo systemctl enable --now plexguide
   sudo journalctl -u plexguide -f
   ```

---

## Miljøvariabler

Alle er valgfrie. Med Docker Compose settes de i `.env` (se `.env.example`).

| Variabel | Standard | Beskrivelse |
| --- | --- | --- |
| `PORT` | `3000` | Med Compose: porten på vertsmaskinen. Uten Docker: porten serveren lytter på. |
| `TZ` | `Europe/Oslo` | Tidssone for logger, varsler og datoer. |
| `NODE_ENV` | `production` i Docker | Må være `production` ved vanlig drift. Uten den starter en ny installasjon med demodata. |
| `SESSION_SECRET` | *(generert)* | Krypteringsnøkkel for lagrede API-nøkler. Står den tom, lages en tilfeldig nøkkel i `data/.instance-secret`. **Endres den senere, kan lagrede nøkler ikke lenger leses.** |
| `PLEX_CLIENT_ID` | *(generert)* | Unik `X-Plex-Client-Identifier` for installasjonen. Genereres som UUID hvis den står tom. |
| `DEMO_SEED` | `false` | `true` gir demodata også i produksjonsmodus. Gjelder bare første oppstart, når `data/store.json` ikke finnes. |

---

## Lagring og data

All tilstand ligger i datamappen: `/app/data` i containeren, som er montert til `./data` på vertsmaskinen.

| Fil | Innhold |
| --- | --- |
| `store.json` | Brukere, forespørsler, krypterte API-nøkler, logo, fargepalett og servernavn. |
| `.instance-secret` | Den automatisk genererte krypteringsnøkkelen. **Ta alltid backup av denne sammen med `store.json`.** Uten den kan lagrede nøkler ikke dekrypteres. |

---

## Førstegangsoppsett

1. **Åpne portalen** på `http://<server-ip>:3000` (eller domenet ditt).
2. **Logg inn med Plex.** Klikk **Logg inn med Plex** og godkjenn i vinduet som åpnes. Den **første** kontoen som logger inn blir administrator.
3. **Velg Plex-server.** Gå til **Adminpanel → Integrasjoner**. Under *Plex Media Server* vises serverne på kontoen din. Velg en adresse (`[Lokal LAN]`, `[Ekstern]` eller `[Relay]`) og klikk **Velg denne**, eller skriv inn URL (for eksempel `http://plex:32400`) og `X-Plex-Token` manuelt. Klikk **Test tilkobling**.
4. **Legg inn TMDB-nøkkel.** Lag en gratis konto på [themoviedb.org](https://www.themoviedb.org/signup) og hent nøkkelen under *Innstillinger → API*. Både den korte *API Key* og den lange *API Read Access Token* virker. Lim den inn under **TMDB**, kryss av for **Aktiv** og klikk **Test tilkobling**.
5. **Koble til Sonarr og Radarr.** Fyll inn URL og API-nøkkel (*Settings → General → Security → API Key*), kryss av for **Aktiv** og klikk **Lagre konfigurasjon**. Etter lagring hentes kvalitetsprofiler og rotmapper automatisk. Velg hvilke ønsker som skal brukes, eller la stå på *Automatisk*. Har du egne 4K-servere, legger du dem inn under **Sonarr 4K** og **Radarr 4K** på samme måte.
6. **Velg språk, guide og standarder.** Under **Adminpanel → Innstillinger** velger du systemspråk (norsk, svensk, dansk, finsk eller engelsk), hvor mange dager frem guiden skal vise, og standardkvote og standardtilgang for nye brukere. Kvoter og tilgang per bruker endres under **Plex-brukere**. Du som eier får ubegrenset kvote og full tilgang.
7. *(Valgfritt)* **Sett opp e-post.** Se [E-postvarsler](#e-postvarsler).
8. **Tilpass utseendet.** Sett **Servernavn** og last opp logo under **Logo & Fargepalett**.
9. **Inviter brukere.** Alle med tilgang til Plex-serveren din kan nå åpne samme adresse og logge inn med sin egen Plex-konto.

**Slik fungerer et ønske:** Brukeren åpner **Legg til ønske**, velger en tittel, eventuelt sesonger og 4K, og klikker **Send ønske**. Administrator ser ønsket under **Mine ønsker** og klikker **Godkjenn**. Tittelen legges da inn i Sonarr/Radarr og søk startes. Hvis Sonarr/Radarr avviser den, vises feilmeldingen, og ønsket kan prøves igjen eller avslås. Når filen er lastet ned, endres status til **Tilgjengelig**, enten via webhook eller ved automatisk sjekk hvert 10. minutt.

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
```bash
cd plexguide
git pull
docker compose up -d --build
```
Data i `./data` beholdes.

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
| `git clone` ber om passord eller gir `Repository not found` | Repoet er privat. Se [Tilgang til repoet](#tilgang-til-repoet-privat). |
| Containeren starter på nytt hele tiden, eller loggen viser `EACCES` | Datamappen eies av `root`. Kjør `sudo chown -R 1000:1000 data` og `docker compose restart`. |
| `port is already allocated` / `EADDRINUSE` | Port 3000 er i bruk. Sett `PORT=3001` (eller en annen ledig port) i `.env` og kjør `docker compose up -d`. |
| Får ikke kontakt med Plex, Sonarr eller Radarr fra containeren | `localhost` inne i containeren er containeren selv. Bruk vertens LAN-IP (f.eks. `http://192.168.1.50:32400`), eller legg tjenestene i samme Docker-nettverk (metode 2). |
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

## Utvikling

Daglig utvikling skjer på branchen `utvikling`. Den merges inn i `main` når endringene er testet.

```bash
git checkout utvikling
npm install
npm run dev
```

`npm run dev` starter serveren med Vite og automatisk omlasting på `http://localhost:3000`. I utviklingsmodus startes en ny installasjon med demodata og innlogget testbruker, så du kan klikke rundt uten Plex.

| Kommando | Hva den gjør |
| --- | --- |
| `npm run dev` | Utviklingsserver med demodata og hot reload. |
| `npm run lint` | Typesjekk med TypeScript. |
| `npm run build` | Bygger webgrensesnittet til `dist/`. |
| `npm start` | Starter serveren (bruk `NODE_ENV=production` for produksjon). |

> Utviklingsserveren og produksjon bruker samme `data/`-mappe når de kjøres fra samme katalog. Slett `data/` før du tester en ren produksjonsinstallasjon lokalt.

Når noe skal over i `main`:
```bash
git checkout main
git merge utvikling
git push
git checkout utvikling
```
