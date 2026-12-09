# Overlevering av nettsiden

Kartlagt 23.11.2026. Målet er at nettsiden ikke skal være avhengig av én
persons private kontoer, og at en ny webansvarlig kan ta over uten hjelp.

## 1. Hva nettsiden består av i dag

| Tjeneste | Brukes til | Eier i dag | Plan | Må flyttes |
|---|---|---|---|---|
| **GitHub** – `broderskapetunity/UnityConnectWeb` (offentlig) | Kildekoden. Push til `main` publiserer siden. | Foreningskontoen `broderskapetunity` (web@) | Gratis | **Flyttes 09.12.2026** |
| **Vercel** – prosjekt `unity-connect-web` | Hosting. Domenet er koblet her. | Foreningskontoen `web-2739` (web@) | Hobby (gratis) | **Flyttet 09.12.2026** |
| **Supabase** – prosjekt `Unity` (`lvoushvzlqathpwcmcet`, Frankfurt) | Database (133 medlemmer), innlogging, bilder til sidene | Foreningens organisasjon «Broderskapet Unity» (web@) | Free | **Ferdig 09.12.2026** |
| **Domeneshop** – `broderskapetunity.no` | Domene og DNS | Konto: `broderskapet.unity@gmail.com`. Innehaver er ikke offentlig, så den kan stå på en privatperson. | Årlig fornyelse | **Sjekk** |
| **Google Workspace** | E-post (styret@broderskapetunity.no) | Ukjent hvem som er administrator | Ukjent | **Sjekk** |
| **Resend** | Sender e-post for nytt passord fra noreply@broderskapetunity.no | Foreningskontoen (web@) | Gratis | **Flyttet 09.12.2026** |
| **Firebase** (gammelt) | Ikke i bruk lenger | Vetles Google-konto (ingen tilgang) | Gratis | **Avviklet 09.12.2026** |

**I koden:** superadmin styres bare av miljøvariabelen `SUPER_ADMIN_EMAILS` i
Vercel (se steg 8). Ingen e-poster står i koden.

**Supabase er flyttet (09.12.2026).** Vetles organisasjon var over gratiskvoten,
og Supabase tillot ikke å overføre prosjektet til en gratis organisasjon så
lenge det sto på vent. Derfor ble det laget et nytt prosjekt i «Broderskapet
Unity», og alt ble kopiert dit: tabeller, brukerkontoer med passord,
sidetekster og bilder. Nøklene i Vercel er byttet, og nettsiden bruker det nye
prosjektet. Det gamle prosjektet (`smbekvnqvmfhrthmihxj`) slettes etter en
ukes tid.

## 2. Forberedelser

1. **Foreningskonto.** Lag en fast e-postadresse som eier alle tjenestene, for
   eksempel `web@broderskapetunity.no` i Google Workspace. Alternativt kan dere
   bruke `broderskapet.unity@gmail.com`. Slå på totrinnsbekreftelse.
2. **Passordhåndterer.** Lagre innlogginger og engangskoder (TOTP) for alle
   tjenestene i en delt passordhåndterer (se kapittel 4). Da er ikke
   totrinnsbekreftelsen knyttet til én persons telefon.
3. **Minst to personer** skal ha tilgang til alt, for eksempel webansvarlig og leder.
4. **Ny webansvarlig** trenger egen GitHub-konto.

## 3. Steg for steg

Rekkefølgen er valgt slik at siden er oppe hele tiden.

### Steg 1 – GitHub
Repoet flyttes til GitHub-brukeren `broderskapetunity`, som eies av web@.
Det gjøres **offentlig**: Vercel sin gratisplan publiserer bare endringer fra
kontoeieren når repoet er privat, men fra alle med skrivetilgang når det er
offentlig. Historikken er sjekket – ingen nøkler, passord eller medlemsdata
ligger i koden.
1. Vetle: repoet → *Settings → General → Danger Zone → Transfer ownership* →
   `broderskapetunity`. web@ godtar overføringen fra e-posten GitHub sender.
2. broderskapetunity: *Settings → Collaborators* → legg til ny webansvarlig
   (og Vetle midlertidig).
3. *Settings → General → Danger Zone → Change visibility* → Public.
4. GitHub videresender den gamle adressen, men oppdater lokalt med
   `git remote set-url origin https://github.com/broderskapetunity/UnityConnectWeb.git`.

### Steg 2 – Vercel ✅ (gjort 09.12.2026)
Importert på web@-kontoen (`web-2739`), domenet flyttet med TXT-verifisering
(`_vercel` i Domeneshop). Det gamle prosjektet hos Vetle kan slettes.

Et Hobby-prosjekt kan ikke overføres til en annen persons Hobby-konto. Det
enkleste er å importere prosjektet på nytt, som tar ca. 15 minutter:
1. Foreningskontoen lager en Vercel-konto og kobler den til GitHub-organisasjonen.
2. *Add New → Project* → velg `UnityConnectWeb` (Next.js oppdages automatisk).
3. Legg inn de samme miljøvariablene som i dag (verdiene hentes fra Vercel/Supabase):
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` og `SUPER_ADMIN_EMAILS`. Ingen `FIREBASE_*`-variabler
   trengs lenger.
4. Deploy, og sjekk at den nye `*.vercel.app`-adressen fungerer.
5. **Bytt domenet:** fjern `broderskapetunity.no` og `www` fra Vetles prosjekt,
   og legg dem til i det nye. DNS i Domeneshop peker allerede til Vercel, så
   det skal ikke endres. Byttet gir et par minutters nedetid.
6. Slett det gamle prosjektet når alt virker.

> Vercel sin Hobby-plan er formelt ment for personlig bruk. Mange små
> foreninger bruker den likevel, men vil dere være helt innenfor vilkårene, er
> riktig plan Pro (se kapittel 4).

### Steg 3 – Supabase ✅ (gjort 09.12.2026)
Nytt prosjekt `lvoushvzlqathpwcmcet` i organisasjonen «Broderskapet Unity»,
eid av web@. Satt opp med:
- selvregistrering av, e-postbekreftelse på
- Site URL `https://broderskapetunity.no`, redirect `https://broderskapetunity.no/**`
- SMTP via Resend (`smtp.resend.com`, port 465, avsender noreply@broderskapetunity.no)
- e-postmalen fra `supabase/templates/reset-password.html`

Gjenstår: slette det gamle prosjektet. SMTP bruker nøkkel fra foreningens Resend-konto.

### Steg 4 – Resend (e-post for nytt passord) ✅ (gjort 09.12.2026)
Domenet ble overtatt fra Vetles Resend-konto (region Ireland). DNS i Domeneshop:
`resend._domainkey` (TXT), `send` og `rsend` (CNAME). Ny nøkkel «Supabase SMTP»
er lagt inn i Supabase, og «Glemt passord?» er testet.

Slik ble det gjort:
1. Foreningskontoen lager en Resend-konto og legger til domenet `broderskapetunity.no`.
2. Resend gir nye DNS-oppføringer. Erstatt `resend._domainkey` og
   `send.broderskapetunity.no` i Domeneshop med de nye verdiene.
3. Lag en API-nøkkel i Resend og lim den inn som passord i Supabase →
   *Authentication → Emails → SMTP Settings* (brukernavn `resend`, host `smtp.resend.com`, port 465).
4. Test «Glemt passord?» på nettsiden.

E-postmalen ligger i `supabase/templates/reset-password.html`.

### Steg 5 – Domenet
1. I Domeneshop: *Mine domener → broderskapetunity.no → Kontaktinfo*. Sjekk hvem
   som står som **innehaver**.
2. Står det en privatperson, bruk *Endre eier* og flytt det til foreningen.
   Det krever at foreningen har organisasjonsnummer i Enhetsregisteret.
3. Slå på automatisk fornyelse, betalt med foreningens kort.

### Steg 6 – Google Workspace
Finn ut hvem som er **superadministrator** (admin.google.com). Det skal være
foreningskontoen pluss minst én person i styret, ikke en tidligere student
alene. Sjekk også om dere kan få Workspace gratis gjennom Google for Nonprofits
(se kapittel 4).

### Steg 7 – Avvikle Firebase ✅ (gjort 09.12.2026)
Brukerne ble flyttet fra Firebase i april 2026, men passordene kunne ikke
flyttes. Til nå sjekket siden det gamle passordet mot Firebase første gang
noen logget inn. Den løsningen er fjernet, siden ingen har tilgang til
Firebase-prosjektet lenger.
- 40 brukere har ikke logget inn siden april. De har fortsatt konto, men må
  lage nytt passord med «Glemt passord?». Innloggingssiden sier dette når
  passordet er feil.
- Det sendes ingen egen melding. Beskjeden kommer på innloggingssiden når
  noen skriver et passord som ikke virker.

### Steg 8 – Admin-tilgang i koden
1. Sett `SUPER_ADMIN_EMAILS` i Vercel til `web@broderskapetunity.no` (kommaseparert ved flere).
   web@ har innloggingskonto i Supabase; passord settes med «Glemt passord?».
2. ✅ Vetles e-post er fjernet fra `lib/server/auth.js` (09.12.2026).
3. Gi ny webansvarlig admin i adminpanelet (Connect → Admin → «Gjør admin»).

### Steg 9 – Avslutning
1. Fjern Vetle fra GitHub-repoet, Supabase-organisasjonen og Resend, og fjern
   `vetle0202@hotmail.no` fra `SUPER_ADMIN_EMAILS`.
2. **Bytt hemmelige nøkler**, siden de har vært hos Vetle:
   - Supabase → *Project Settings → API Keys*: lag ny secret key, oppdater
     `SUPABASE_SERVICE_ROLE_KEY` i Vercel, deploy, og slett den gamle.
   - Resend: lag ny API-nøkkel og oppdater den i Supabase SMTP.
3. Sjekk at innlogging, «Glemt passord?», redigering av profil og adminpanelet virker.

## 4. Abonnementer – hva trengs?

Priser per november 2026. Sjekk gjeldende priser før dere bestiller.

| Tjeneste | Gratis holder? | Betalt | Anbefaling |
|---|---|---|---|
| **Domene** (Domeneshop) | – | Årlig fornyelse | **Må ha.** Automatisk fornyelse med foreningens kort. |
| **Supabase** | Ja for trafikken. Men Free har ingen backup dere kan gjenopprette fra, og prosjekter som ikke er i bruk kan bli satt på pause. | Pro: 25 USD/mnd | **Anbefalt.** Medlemsregisteret uten backup er den største risikoen. Gratis alternativ: automatisk ukentlig backup via GitHub Actions. |
| **Vercel** | Ja teknisk (Hobby) | Pro: 20 USD/mnd per bruker | Start med Hobby. Gå over til Pro hvis dere vil være strengt innenfor vilkårene eller trenger flere brukere. |
| **Resend** | Ja (3 000 e-poster/mnd, 100 per dag) | – | Gratis holder. |
| **GitHub** | Ja (gratis organisasjon) | – | Gratis holder. |
| **Google Workspace** | Mulig gjennom Google for Nonprofits | Per bruker/mnd | Sjekk hva dere betaler i dag, og om foreningen kvalifiserer (krever registrering via TechSoup Norge). |
| **Passordhåndterer** | Bitwarden: gratis for 2 personer | Bitwarden Teams: ca. 4 USD per bruker/mnd | **Anbefalt.** Gjør neste overlevering enkel. |
| **Oppetidsvarsling** | Ja (f.eks. UptimeRobot) | – | Fint å ha: e-post hvis siden går ned. |

**Minimum:** bare domenet.
**Anbefalt:** domenet + Supabase Pro (ca. 25 USD/mnd) + Bitwarden gratis.

## 5. Daglig drift for ny webansvarlig

- **Tekst og bilder** på sidene endres i Connect → Admin → Sideinnhold. Ingen kode trengs.
- **Nye medlemmer:** Connect → Admin → Legg til medlem. Personen registrerer seg
  selv på `/connect/sign-up` med samme e-post.
- **Kodeendringer:** se `README.md`. Push til `main` publiserer automatisk.
  Kjør `npm run build` og `npm run lint` først.
- **Hvert semester:** oppdater styreroller, datoen for infovors og søknadsfristen.
