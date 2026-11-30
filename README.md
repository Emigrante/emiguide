# PlexGuide (MediaNexus)

**MediaNexus** er en selvhostet medieoversikt og forespørselsportal for **Plex**, **Overseerr / Seerr**, **Sonarr** og **Radarr**. Den kjøres i Docker-containeren **`PlexGuide`**, eller direkte med Node.js.

Portalen gir servereieren og Plex-brukerne ett sted å se hva som finnes i biblioteket, hva som mangler og hvilke serie- og sesongpremierer som kommer. Brukerne kan sende forespørsler til Overseerr og se kvotene sine der.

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
- [Webhooks og pushvarsler](#webhooks-og-pushvarsler)
- [Reverse proxy og HTTPS](#reverse-proxy-og-https)
- [Oppdatering, backup og gjenoppretting](#oppdatering-backup-og-gjenoppretting)
- [Feilsøking](#feilsøking)
- [Utvikling](#utvikling)

---

## Hva kan den gjøre?

- **Plex-innlogging (PIN OAuth):** Brukerne logger inn med sin egen Plex-konto via `app.plex.tv`. De som har tilgang til administratorens Plex-server slipper inn uten eget passord.
- **Første innlogging blir administrator:** En ny installasjon er ikke knyttet til noen. Den første Plex-kontoen som logger inn blir administrator og kobler portalen til sin egen Plex-server.
- **Tydelig tilgjengelighet på hvert cover:**
  - **Grønt banner:** Tittelen finnes i Plex, med dato og klokkeslett for når den ble lagt til.
  - **Rødt banner:** Tittelen mangler og kan forespørres.
- **Seriepremierer og sesongpremierer:** Egne filtre og merking på kort og detaljsider.
- **Forespørsler og kvoter via Overseerr / Seerr:** Hele filmer eller utvalgte sesonger sendes til Overseerr, og hver bruker ser hvor mye av film- og seriekvoten som er igjen.
- **Eget servernavn:** Forsiden viser for eksempel *«Nylig lagt til i HjemmeKino»*.
- **Fargepalett fra egen logo:** Last opp en logo (`PNG`, `SVG`, `JPG` eller `WebP`), så hentes farger ut automatisk og brukes i hele grensesnittet og i `/api/branding`.
- **7 språk:** Norsk, svensk, dansk, tysk, fransk, spansk og engelsk.
- **Webhooks og pushvarsler:** Tar imot hendelser fra Overseerr, Sonarr, Radarr og Plex, og varsler i appen og via **ntfy / UnifiedPush** når en forespørsel blir godkjent og når tittelen er klar.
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

**Valgfritt, men anbefalt:**
- **Overseerr** (eller Jellyseerr / Seerr) for forespørsler og kvoter.
- **Sonarr** (serier) og **Radarr** (filmer).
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

Bruk denne hvis Plex, Overseerr, Sonarr og Radarr allerede kjører i én `docker-compose.yml`. Da kan containerne nå hverandre via containernavn.

1. **Klon repoet** i en undermappe ved siden av din eksisterende `docker-compose.yml`:
   ```bash
   cd /opt/docker
   git clone https://github.com/Emigrante/plexguide.git
   mkdir -p plexguide-data && sudo chown 1000:1000 plexguide-data
   ```
2. **Legg til `plexguide` under `services:`** i din `docker-compose.yml`, på samme nettverk som de andre tjenestene (her `media_net`):
   ```yaml
   services:
     # ... plex, overseerr, sonarr, radarr ...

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
   > `plex`, `overseerr`, `sonarr` og `radarr` må også ha `networks: [media_net]`. Finnes nettverket fra før, bruk `external: true` i stedet for `driver: bridge`.
3. **Bygg og start bare PlexGuide:**
   ```bash
   docker compose up -d --build plexguide
   ```
4. **Bruk interne adresser** i Adminpanelet:

   | Tjeneste | Adresse |
   | --- | --- |
   | Plex | `http://plex:32400` |
   | Overseerr | `http://overseerr:5055` |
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
4. **Koble til Overseerr, Sonarr og Radarr.** Fyll inn URL og API-nøkkel, kryss av for **Aktiv**, klikk **Test tilkobling** og **Lagre konfigurasjon**.

   API-nøklene finner du her:
   - Overseerr: *Settings → General → API Key*
   - Sonarr / Radarr: *Settings → General → Security → API Key*
5. **Tilpass utseendet.** Sett **Servernavn** og last opp logo under **Logo & Fargepalett**.
6. **Synkroniser biblioteket.** Klikk **Synkroniser nå** øverst i Adminpanelet for å hente filmer, serier og postere fra Plex.
7. **Inviter brukere.** Alle med tilgang til Plex-serveren din kan nå åpne samme adresse og logge inn med sin egen Plex-konto.

---

## Webhooks og pushvarsler

Gå til **Adminpanel → Webhooks & Push**. Der vises de ferdige URL-ene, og du kan sette en **Webhook Secret** og et **ntfy-topic**.

Formatet er:

```
http(s)://<din-adresse>/api/webhooks/<kilde>
```

| Kilde | URL-slutt | Hvor den legges inn |
| --- | --- | --- |
| Overseerr | `/api/webhooks/overseerr` | *Settings → Notifications → Webhook* |
| Sonarr | `/api/webhooks/sonarr` | *Settings → Connect → + → Webhook* |
| Radarr | `/api/webhooks/radarr` | *Settings → Connect → + → Webhook* |
| Plex | `/api/webhooks/plex` | *Plex → Settings → Webhooks* (krever Plex Pass) |

**Webhook Secret er påkrevd.** Kall uten riktig hemmelighet avvises med `401`. En ny installasjon får en tilfeldig hemmelighet som ikke vises i klartekst, så:

1. Skriv inn din egen hemmelighet i feltet **Webhook Secret** og lagre. Lag gjerne en tilfeldig en med `openssl rand -hex 16`.
2. Send den med hvert kall, enten som header `x-webhook-secret: <hemmelighet>` eller ved å legge `?secret=<hemmelighet>` på slutten av URL-en.

Plex og Overseerr kan ikke sende egne headere, så bruk `?secret=` der, for eksempel:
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
| Får ikke kontakt med Plex eller Overseerr fra containeren | `localhost` inne i containeren er containeren selv. Bruk vertens LAN-IP (f.eks. `http://192.168.1.50:32400`), eller legg tjenestene i samme Docker-nettverk (metode 2). |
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
