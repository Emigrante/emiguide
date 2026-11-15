# MediaNexus — Self-Hosted Plex, Overseerr, Sonarr & Radarr Portal

En selvhostet medie- og request-portal for **Plex**, **Overseerr / Seerr**, **Sonarr** og **Radarr** med flerspråklig grensesnitt (norsk, svensk, dansk, tysk, fransk, spansk, engelsk), dynamisk logobasert fargepalett, serie-/sesongpremierer og pushvarsler via `ntfy`.

## Kom i gang på 1 minutt (Docker Compose)

1. Klon prosjektet og start containeren:
   ```bash
   docker compose up -d --build
   ```
2. Åpne **`http://localhost:3000`** i nettleseren.
3. Klikk **Logg inn med Plex**:
   - Den **første** brukeren som logger inn blir automatisk **Administrator**.
   - Alle nøkler (`SESSION_SECRET` og `PLEX_CLIENT_ID`) genereres automatisk per installasjon i `./data`.
4. Gå til **Adminpanel → Integrasjoner**:
   - Velg din egen **Plex-server** fra listen over oppdagede servere (lokal LAN- eller ekstern URL), eller legg inn URL og `X-Plex-Token` manuelt.
   - Legg inn URL og API-nøkkel for **Overseerr**, **Sonarr**, **Radarr** og eventuelt **ntfy**.
   - Sett ønsket **Servernavn** slik at forsiden viser f.eks. *«Nylig lagt til i <ditt servernavn>»*.
   - Klikk **Synkroniser nå** for å hente ditt bibliotek.
5. Alle andre Plex-brukere med tilgang til din valgte Plex-server kan nå logge rett inn med sin egen Plex-konto.
