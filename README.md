# UnityConnect Web

Nettside for **Broderskapet Unity** ved NMBU. Inneholder offentlig nettside,
medlemsportal (`/connect`) og adminpanel.

## Tech stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS 3 + tilpassede stilark per side
- **Database:** Supabase Postgres
- **Auth:** Supabase Auth (GoTrue)
- **Bildebehandling:** Sharp
- **Hosting:** Vercel

## Kom i gang

### Forutsetninger

- Node.js 22.x
- Konto i Supabase med opprettet prosjekt
- For migreringsscriptet: Firebase service-account (gammelt prosjekt)

### Installer

```bash
npm install
```

### Miljøvariabler

Opprett `.env.local` i prosjektroten:

```env
# Supabase (klient + server)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...

# Brukes kun av /api/auth/firebase-fallback under overgangsperioden
FIREBASE_API_KEY=AIzaSy...
```

`SUPABASE_SERVICE_ROLE_KEY` brukes på serveren og må aldri eksponeres i klienten.
`NEXT_PUBLIC_*`-variabler er trygge å sende til nettleseren.

### Kjør lokalt

```bash
npm run dev
```

Appen kjører på [http://localhost:3000](http://localhost:3000).

## Prosjektstruktur

```
app/
  page.jsx                    # Forsiden
  om-oss/                     # Om oss
  medlemmer/                  # Offentlig medlemsliste
  alumni/                     # Alumni-oversikt
  infovors/                   # Infovors-info
  soknad/                     # Søknad
  veldedighet/                # United Aid
  connect/                    # Innlogget medlemsportal
    page.jsx                  #   Medlemsfeed
    profile/                  #   Min profil + /[id]
    edit-profile/             #   Rediger profil
    admin/                    #   Adminpanel
    (auth)/sign-in/           #   Logg inn
    (auth)/sign-up/           #   Registrer
  api/
    whitelist/                # Godkjente e-poster
    medlemmer/                # Aktive medlemmer
    alumni/                   # Alumni-medlemmer
    membercards/              # Medlemssøk
    profile/                  # Enkeltprofil
    edit-profile/             # Lagre profil
    auth/
      whoami/                 # Innlogget bruker + medlemsdata
      register/               # Markerer registeredAt etter sign-up
      firebase-fallback/      # Sømløs passordmigrering fra Firebase
    admin/
      add-member/
      delete-member/
      export-members/
      member-stats/
      site-content/

components/
  MainNav.jsx                 # Offentlig nav
  SiteFooter.jsx              # Offentlig footer
  Nav.jsx                     # Connect-nav
  Footer.jsx                  # Connect-footer
  Feed.jsx                    # Medlemsfeed
  MemberCard.jsx              # Medlemskort
  MemberCardList.jsx
  Profile.jsx                 # Profilvisning
  AlumniList.jsx              # Alumni-paginering
  AdminContentEditor.jsx      # Sideinnholds-editor
  InstagramEmbed.jsx          # Instagram-embed på forsiden
  RootLayoutClient.jsx

utils/
  supabase.js                 # Browser-klient
  supabaseAdmin.js            # Service-role klient (server)
  useAuth.js                  # React-hook for auth-state + medlemsdata
  cache.js                    # Next.js cache rundt Supabase-spørringer
  members.js                  # Hjelpere for aktive/alumni

styles/
  globals.css                 # Designtokens og delte komponenter
  navbar.css, aid.css, infovors.css, soknad.css, members.css, connect.css

supabase/
  schema.sql                  # SQL-skjema (tabeller, indekser, RLS)

scripts/
  migrate-from-firebase.mjs   # Engangs migrering Firestore + Firebase Auth
                              # → Supabase. Idempotent.
```

## Database

### Tabeller

| Tabell | Innhold |
|--------|---------|
| `members` | Profildata. Felter er camelCase for å matche eksisterende klientkode. |
| `whitelist` | Godkjente e-poster. Krevd for å registrere ny konto. |
| `site_content` | JSONB med redigerbart innhold per offentlig side. |

Hele skjemaet ligger i `supabase/schema.sql`. RLS er på med default-deny;
applikasjonen aksesserer kun via service-role i API-rutene.

### Migrering fra Firebase

Førstegangsmigrering kjøres med:

```bash
npm run migrate:dry      # tørrkjøring (ingen skriving)
npm run migrate          # ekte kjøring
```

Scriptet leser fra Firestore (`members`, `whitelist`, `siteContent`) og
Firebase Auth, og skriver alt til Supabase. Idempotent — kan kjøres flere
ganger.

Brukerne opprettes i Supabase med en sikker placeholder som passord. Selve
passord-byttet skjer ved første innlogging via `/api/auth/firebase-fallback`,
som verifiserer mot Firebase REST API og setter passordet i Supabase. Bruker
merker bare et halvt sekund ekstra første gang.

## Auth-flyt

```
Bruker → /connect/sign-in
  ↓ supabase.auth.signInWithPassword()
  ├─ OK    → /connect
  └─ FEIL  → POST /api/auth/firebase-fallback (verifiser mot Firebase)
              ↓ OK
              supabase.auth.admin.updateUserById({ password })
              ↓
              supabase.auth.signInWithPassword() (retry)
              ↓
              /connect
```

## Admin-funksjoner

Admin-status bestemmes av `members.isAdmin` (eller superadmin-e-post i
`/api/auth/whoami`). Klienten bruker `useAuth`-hooken som returnerer
`{ user, member, isAdmin, loading }`.

Admin-fanen har:

- **Medlemmer:** søk, filter, legg til, rediger, slett, gjør admin, eksporter CSV
- **Sideinnhold:** rediger tekstene som vises på offentlige sider
- **Statistikk:** brukerkonto-rate, profilutfylling, fordeling per opptakskull

## Deploy

Pushes til `main` deployer automatisk via Vercel.

Sett miljøvariablene i **Vercel Dashboard → Settings → Environment Variables**
før første deploy etter migreringen. Bruk `.env.vercel` (gitignored) som mal —
Vercel kan importere `.env`-filen direkte.

## Etter migreringen

Når alle aktive brukere har logget inn én gang og fått passordet sitt over i
Supabase:

1. Sjekk Supabase Dashboard → Authentication → Users → filtrer på
   `needs_firebase_fallback: true` i metadata. Send password-reset til de
   som er igjen.
2. Fjern `firebase-admin` fra `devDependencies` og slett `scripts/migrate-from-firebase.mjs`.
3. Slett `/api/auth/firebase-fallback`-ruten og fjern `FIREBASE_API_KEY` fra
   miljøvariablene.
4. Slett Firebase-prosjektet i Google Cloud Console.
