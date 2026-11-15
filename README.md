# MediaNexus

**MediaNexus** er en komplett, selvhostet medieoversikt- og requestportal for **Plex**, **Overseerr / Seerr**, **Sonarr** og **Radarr**, utviklet for å kjøre enkelt og sikkert i Docker på Linux (eller direkte med Node.js).

Målet med MediaNexus er å gi både servereier og Plex-brukere én samlet, lynrask og oversiktlig portal hvor man umiddelbart ser hva som finnes i biblioteket, hva som mangler, når nye serie- og sesongpremierer dukker opp, og kan sende forespørsler via Overseerr med full oversikt over kvoter og statusvarsler.

---

## Innholdsfortegnelse

- [Hva kan MediaNexus gjøre?](#hva-kan-medianexus-gjøre)
- [Forutsetninger](#forutsetninger)
- [Installasjonsmetoder (punkt for punkt)](#installasjonsmetoder-punkt-for-punkt)
  - [Metode 1: Docker Compose (anbefalt — frittstående)](#metode-1-docker-compose-anbefalt--frittstående)
  - [Metode 2: Legg inn i eksisterende `docker-compose.yml` (sammen med Plex / \*arr)](#metode-2-legg-inn-i-eksisterende-docker-composeyml-sammen-med-plex--arr)
  - [Metode 3: Docker Compose direkte fra GitHub-URL (uten manuell kloning)](#metode-3-docker-compose-direkte-fra-github-url-uten-manuell-kloning)
  - [Metode 4: Ren Docker CLI (`docker build` + `docker run`)](#metode-4-ren-docker-cli-docker-build--docker-run)
  - [Metode 5: Portainer / Unraid / Synology (Stack via nettleser)](#metode-5-portainer--unraid--synology-stack-via-nettleser)
  - [Metode 6: Manuell installasjon uten Docker (Node.js 22+ / `systemd`)](#metode-6-manuell-installasjon-uten-docker-nodejs-22--systemd)
- [Miljøvariabler og lagring](#miljøvariabler-og-lagring)
- [Førstegangsoppsett etter installasjon (punkt for punkt)](#førstegangsoppsett-etter-installasjon-punkt-for-punkt)
- [Reverse Proxy og HTTPS (Caddy, Nginx, Traefik)](#reverse-proxy-og-https-caddy-nginx-traefik)
- [Oppdatering, backup og feilsøking](#oppdatering-backup-og-feilsøking)

---

## Hva kan MediaNexus gjøre?

- **Universell installasjon — ikke låst til én eier:** Når en ny instans startes for første gang, er den helt åpen og uknyttet. Den **første** personen som logger inn med sin Plex-konto blir automatisk **Administrator** og kobler portalen til **sin egen** Plex-server.
- **Plex-autentisering (PIN OAuth):** Brukere logger inn direkte med sin egen Plex-konto via `app.plex.tv`. Systemet sjekker automatisk om brukeren har tilgang til administratorens Plex-server — har de tilgang, logges de inn uten egne passord.
- **Tydelig tilgjengelighet på hvert cover:**
  - **Grønn bunnbanner:** Tittelen er tilgjengelig, med ikon og dato/klokkeslett for når den ble lagt til.
  - **Rød bunnbanner:** Tittelen mangler og kan forespørres.
- **Seriepremierer og Sesongpremierer:** Egne filtre og tydelig premieremerking på seriekort og detaljsider slik at brukere raskt ser nye serier og nye sesonger.
- **Forespørsler & kvoter via Overseerr / Seerr:** Alle forespørsler (hele filmer eller utvalgte TV-sesonger) sendes til Overseerr, med visning av gjenværende film- og seriekvote per bruker.
- **Tilpasset servernavn på forsiden:** Administrator kan sette valgfritt servernavn slik at forsiden og detaljsidene automatisk viser f.eks. *«Nylig lagt til i MittBibliotek»*.
- **Automatisk fargepalett fra egen logo:** Last opp egen logo (`PNG`, `SVG`, `JPG` eller `WebP`) i Adminpanelet. Systemet trekker automatisk ut primær- og aksentfarger og tilpasser hele grensesnittet (samt `/api/branding` for eksterne klienter).
- **7 språk:** Øyeblikkelig bytte mellom **Norsk, Svensk, Dansk, Tysk, Fransk, Spansk og Engelsk**.
- **Webhooks & Pushvarsler:** Mottar hendelser fra Overseerr, Sonarr, Radarr og Plex, og sender varsler i appen og pushvarsler via selvhostet **`ntfy` / UnifiedPush** (eller valgfri FCM) når en forespørsel blir godkjent og når tittelen er klar i Plex.
- **Sikker håndtering av nøkler og postere:** Alle API-nøkler og `X-Plex-Token` krypteres med **AES-256-GCM** på serveren. Plex-postere hentes gjennom en intern proxy (`/api/plex/thumb`) slik at token aldri eksponeres i nettleseren.

---

## Forutsetninger

- **Obligatorisk:** En **Plex-konto** og tilgang til en **Plex Media Server**.
- **Valgfritt (anbefalt for full funksjonalitet):**
  - **Overseerr** (eller Jellyseerr/Seerr) for forespørsler og brukerkvoter.
  - **Sonarr** (TV-serier) og **Radarr** (filmer).
  - **ntfy** (selvhostet eller `https://ntfy.sh`) for pushvarsler til mobil/Android.
- **For Docker-metodene:** Docker Engine + Docker Compose v2 (`docker compose version`).
- **For manuell installasjon:** Node.js **v22.0 eller nyere** og `npm`.

---

## Installasjonsmetoder (punkt for punkt)

Velg den metoden som passer best for din server eller ditt oppsett.

---

### Metode 1: Docker Compose (anbefalt — frittstående)

Bruk denne metoden hvis du vil kjøre MediaNexus som en egen, isolert Docker-stack på serveren din.

1. **Åpne terminalen på Linux-serveren** og klon repositoryet:
   ```bash
   git clone https://github.com/<ditt-brukernavn>/medianexus.git
   cd medianexus
   ```
2. *(Valgfritt)* Hvis du vil endre port (standard `3000`) eller tidssone, opprett en `.env`-fil fra malen:
   ```bash
   cp .env.example .env
   nano .env
   ```
   > Du trenger **ikke** å fylle ut `SESSION_SECRET` eller `PLEX_CLIENT_ID` — disse genereres automatisk første gang containeren starter.
3. **Bygg og start containeren** i bakgrunnen:
   ```bash
   docker compose up -d --build
   ```
4. **Kontroller at containeren kjører og er frisk:**
   ```bash
   docker compose ps
   docker compose logs -f medianexus
   ```
5. **Åpne portalen i nettleseren:**
   Gå til `http://<din-server-ip>:3000` og fortsett til [Førstegangsoppsett](#førstegangsoppsett-etter-installasjon-punkt-for-punkt).

---

### Metode 2: Legg inn i eksisterende `docker-compose.yml` (sammen med Plex / \*arr)

Bruk denne metoden hvis du allerede har Plex, Overseerr, Sonarr og Radarr i én eksisterende `docker-compose.yml`. Da kan containerne kommunisere direkte via interne containernavn.

1. **Klon MediaNexus** inn i en undermappe ved siden av din eksisterende `docker-compose.yml` (f.eks. `/opt/docker/medianexus`):
   ```bash
   cd /opt/docker
   git clone https://github.com/<ditt-brukernavn>/medianexus.git
   ```
2. **Åpne din eksisterende `docker-compose.yml`:**
   ```bash
   nano docker-compose.yml
   ```
3. **Legg til `medianexus` under `services:`** og koble den til samme Docker-nettverk som Plex, Overseerr, Sonarr og Radarr (her kalt `media_net`):
   ```yaml
   services:
     # ... dine eksisterende tjenester (plex, overseerr, sonarr, radarr) ...

     medianexus:
       build:
         context: ./medianexus
         dockerfile: Dockerfile
       container_name: medianexus
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         PORT: 3000
         TZ: Europe/Oslo
         # Valgfrie: la stå tomme for automatisk generering i /app/data
         SESSION_SECRET: ""
         PLEX_CLIENT_ID: ""
       volumes:
         - ./medianexus-data:/app/data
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
   > **Viktig:** Pass på at `plex`, `overseerr`, `sonarr` og `radarr` også har `networks: [media_net]` i samme `docker-compose.yml` (eller bruk `external: true` hvis nettverket allerede finnes).
4. **Bygg og start `medianexus`:**
   ```bash
   docker compose up -d --build medianexus
   ```
5. **Bruk interne Docker-adresser under oppsettet:**
   Når du åpner `http://<din-server-ip>:3000` og går til Adminpanelet, kan du bruke:
   - Plex: `http://plex:32400`
   - Overseerr: `http://overseerr:5055`
   - Sonarr: `http://sonarr:8989`
   - Radarr: `http://radarr:7878`

---

### Metode 3: Docker Compose direkte fra GitHub-URL (uten manuell kloning)

Docker Compose kan bygge imaget direkte fra GitHub uten at du trenger å kjøre `git clone` først.

1. **Opprett en arbeidsmappe** og lag en `docker-compose.yml`:
   ```bash
   mkdir -p ~/medianexus && cd ~/medianexus
   nano docker-compose.yml
   ```
2. **Lim inn følgende innhold** (bytt `<ditt-brukernavn>` med faktisk GitHub-konto/repo):
   ```yaml
   services:
     medianexus:
       build: https://github.com/<ditt-brukernavn>/medianexus.git#main
       container_name: medianexus
       restart: unless-stopped
       ports:
         - "3000:3000"
       environment:
         NODE_ENV: production
         PORT: 3000
         TZ: Europe/Oslo
       volumes:
         - ./data:/app/data
   ```
3. **Start containeren:**
   ```bash
   docker compose up -d --build
   ```
4. **Åpne i nettleseren:** `http://<din-server-ip>:3000`.

---

### Metode 4: Ren Docker CLI (`docker build` + `docker run`)

Bruk denne metoden hvis du foretrekker rene `docker`-kommandoer uten Docker Compose.

1. **Klon koden og gå inn i mappen:**
   ```bash
   git clone https://github.com/<ditt-brukernavn>/medianexus.git
   cd medianexus
   ```
2. **Bygg Docker-imaget:**
   ```bash
   docker build -t medianexus:latest .
   ```
3. **Opprett datamappe og start containeren:**
   ```bash
   mkdir -p $(pwd)/data

   docker run -d \
     --name medianexus \
     --restart unless-stopped \
     -p 3000:3000 \
     -e NODE_ENV=production \
     -e TZ=Europe/Oslo \
     -v $(pwd)/data:/app/data \
     medianexus:latest
   ```
   *(Valgfritt: legg til `--network media_net` hvis Plex/Overseerr kjører på et eget Docker-nettverk.)*
4. **Bekreft at den kjører:**
   ```bash
   docker logs -f medianexus
   ```

---

### Metode 5: Portainer / Unraid / Synology (Stack via nettleser)

Hvis du administrerer Docker via webgrensesnitt (Portainer Stacks, Synology Container Manager Projects eller Unraid Compose Manager):

1. **Opprett en persistent mappe** på verten, f.eks. `/volume1/docker/medianexus/data` (Synology) eller `/mnt/user/appdata/medianexus` (Unraid).
2. **Gå til Stacks / Projects → Add Stack / New Project** og velg **Repository** (eller lim inn Compose-filen fra Metode 3):
   - **Repository URL:** `https://github.com/<ditt-brukernavn>/medianexus`
   - **Compose path:** `docker-compose.yml`
   - Eller bruk **Web Editor** med YAML-en fra Metode 3, og bytt `./data:/app/data` til stien du opprettet i punkt 1.
3. **Legg eventuelt til miljøvariabler** (`PORT=3000`, `TZ=Europe/Oslo`).
4. **Klikk Deploy the stack.**
5. Åpne `http://<nas-ip>:3000`.

---

### Metode 6: Manuell installasjon uten Docker (Node.js 22+ / `systemd`)

Ønsker du å kjøre MediaNexus direkte på Linux, macOS eller Windows uten Docker:

1. **Kontroller at du har Node.js 22 eller nyere:**
   ```bash
   node -v
   ```
2. **Klon prosjektet og installer avhengigheter:**
   ```bash
   git clone https://github.com/<ditt-brukernavn>/medianexus.git
   cd medianexus
   npm ci
   ```
3. **Bygg webapplikasjonen for produksjon:**
   ```bash
   npm run build
   ```
4. **Start produksjonsserveren:**
   ```bash
   NODE_ENV=production PORT=3000 npm start
   ```
5. *(Valgfritt på Linux)* **Kjør som bakgrunnstjeneste med `systemd`:**
   Opprett `/etc/systemd/system/medianexus.service`:
   ```ini
   [Unit]
   Description=MediaNexus Web Portal
   After=network.target

   [Service]
   Type=simple
   User=www-data
   WorkingDirectory=/opt/medianexus
   Environment=NODE_ENV=production
   Environment=PORT=3000
   Environment=TZ=Europe/Oslo
   ExecStart=/usr/bin/npm start
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```
   Aktiver og start tjenesten:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now medianexus
   ```

---

## Miljøvariabler og lagring

| Variabel | Standard | Beskrivelse |
| --- | --- | --- |
| `NODE_ENV` | `production` | Skal stå til `production` ved vanlig drift slik at instansen starter uten demobrukere og krever Plex-innlogging. |
| `PORT` | `3000` | Porten serveren lytter på inne i containeren. |
| `TZ` | `Europe/Oslo` | Tidssone for logger, varsler og datovisning. |
| `SESSION_SECRET` | *(auto-generert)* | Nøkkel brukt til kryptering av API-nøkler (AES-256-GCM). Hvis den ikke settes, opprettes en tilfeldig 256-bits nøkkel automatisk i `/app/data/.instance-secret`. |
| `PLEX_CLIENT_ID` | *(auto-generert)* | Unik `X-Plex-Client-Identifier` for din installasjon. Genereres automatisk som UUID ved første oppstart hvis den ikke er oppgitt. |

**Persistent lagring (`/app/data`):**
All konfigurasjon lagres i `/app/data` (montert til `./data` eller `./medianexus-data`):
- `store.json` — krypterte API-nøkler, brukere, forespørsler, logo, fargepalett og servernavn.
- `.instance-secret` — automatisk generert krypteringsnøkkel for denne instansen.

---

## Førstegangsoppsett etter installasjon (punkt for punkt)

1. **Åpne portalen:** Gå til `http://<din-server-ip>:3000` (eller ditt domene).
2. **Krev eierskap med din egen Plex-konto:**
   - Klikk **Logg inn med Plex**.
   - Godkjenn i Plex-vinduet som åpnes.
   - Den **første** Plex-kontoen som logger inn blir automatisk **Administrator** for denne installasjonen.
3. **Velg din egen Plex-server:**
   - Gå til **Adminpanel → Integrasjoner**.
   - Under *Plex Media Server* ser du automatisk serverne som tilhører Plex-kontoen din.
   - Velg ønsket tilkoblingsadresse fra rullegardinlisten (`[Lokal LAN]`, `[Ekstern]` eller `[Relay]`) og klikk **Velg denne**, eller skriv inn egen Docker/LAN-URL (f.eks. `http://plex:32400`) og `X-Plex-Token` manuelt.
   - Klikk **Test tilkobling** for å bekrefte kontakt.
4. **Koble til Overseerr / Seerr, Sonarr og Radarr:**
   - Fyll inn URL og API-nøkkel for tjenestene du bruker.
   - Kryss av for **Aktiv**, klikk **Test tilkobling**, og trykk **Lagre konfigurasjon**.
5. **Sett ditt eget servernavn på forsiden og tilpass design:**
   - Skriv inn ønsket **Servernavn** under *Plex Media Server* eller *Logo & Fargepalett* (f.eks. `HjemmeKino`) slik at forsiden viser *«Nylig lagt til i HjemmeKino»*.
   - Last opp egen logo under **Logo & Fargepalett** for automatisk generering av fargepalett.
6. **Synkroniser biblioteket:**
   - Klikk **Synkroniser nå** øverst i Adminpanelet for å hente inn filmer, serier og postere fra Plex-serveren din.
7. *(Valgfritt)* **Sett opp Webhooks & Pushvarsler:**
   - Gå til **Adminpanel → Webhooks & Push**, angi en valgfri Webhook Secret og `ntfy`-topic, og legg inn webhook-URL-ene i Overseerr, Sonarr, Radarr og Plex.
8. **Inviter brukere:**
   - Alle som har tilgang til din Plex-server kan nå åpne samme nettside og logge inn med sin egen Plex-konto.

---

## Reverse Proxy og HTTPS (Caddy, Nginx, Traefik)

Skal portalen deles utenfor lokalnettet, anbefales HTTPS via reverse proxy.

### Caddy (`Caddyfile`)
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

    client_max_body_size 10M;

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

### Traefik (Docker labels i `docker-compose.yml`)
```yaml
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.medianexus.rule=Host(`media.dittdomene.no`)"
      - "traefik.http.routers.medianexus.entrypoints=websecure"
      - "traefik.http.routers.medianexus.tls.certresolver=letsencrypt"
      - "traefik.http.services.medianexus.loadbalancer.server.port=3000"
```

---

## Oppdatering, backup og feilsøking

### Oppdatere til nyeste versjon
```bash
cd medianexus
git pull
docker compose up -d --build
```

### Ta backup av innstillinger, brukere og logo
All tilstand ligger i datamappen (`./data` eller `./medianexus-data`):
```bash
tar -czf medianexus-backup-$(date +%F).tar.gz ./data
```

### Feilsøking
- **Plex-innlogging åpner ikke vindu:** Kontroller at nettleseren ikke blokkerer popup-vinduer når du klikker *Åpne Plex-innlogging*.
- **Får ikke kontakt med Plex/Overseerr fra Docker:** Hvis tjenestene kjører på samme vertsmaskin uten felles Docker-nettverk, bruk vertens LAN-IP (f.eks. `http://192.168.1.50:32400`) i stedet for `localhost` eller `127.0.0.1`.
- **Rettighetsfeil i `/app/data`:** Containeren kjører som ikke-root (`node`, UID `1000`). På Linux kan du ved behov sette eierskap på lokal datamappe med `sudo chown -R 1000:1000 ./data`.
- **Se sanntidslogger:**
  ```bash
  docker compose logs -f medianexus
  ```
- **Starte helt på nytt (nullstill eier og innstillinger):**
  Stopp containeren, slett innholdet i `./data` og start containeren på nytt — neste Plex-innlogging blir ny Administrator.
