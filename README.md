# UnityConnect Web

Intern nettside for Unity Linjeforening. Gir medlemmer mulighet til a opprette bruker, oppdatere profilen sin, og holde kontakt med hverandre. Adminer kan administrere medlemmer, se statistikk over onboarding, og redigere innhold pa nettsiden.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **Database:** Firebase Firestore
- **Autentisering:** Firebase Auth
- **Bildebehandling:** Sharp
- **Hosting:** Vercel

## Kom i gang

### Forutsetninger

- Node.js 22.x
- Firebase-prosjekt med Firestore og Auth aktivert

### Installasjon

```bash
npm install
```

### Miljovariabler

Opprett en `.env.local`-fil i roten av prosjektet:

```env
# Firebase klient (brukes i nettleseren)
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
FIREBASE_MEASUREMENT_ID=

# Firebase Admin (brukes pa serveren)
GOOGLE_APPLICATION_CREDENTIALS=./firebase-secrets.json
```

`firebase-secrets.json` er service account-nokkelen fra Firebase Console. Denne filen skal **aldri** committes til git.

### Kjor lokalt

```bash
npm run dev
```

Appen kjorer pa [http://localhost:3000](http://localhost:3000).

## Prosjektstruktur

```
app/
  page.jsx                    # Forsiden
  om-oss/                     # Om oss
  medlemmer/                  # Offentlig medlemsliste
  alumni/                     # Alumni-oversikt
  infovors/                   # Infovors-info
  soknad/                     # Soknadsskjema
  veldedighet/                # Veldedighet
  connect/
    page.jsx                  # Innlogget forside (Feed)
    (auth)/sign-in/           # Innlogging
    (auth)/sign-up/           # Registrering
    profile/                  # Min profil
    edit-profile/             # Rediger profil
    admin/                    # Admin-panel
  api/
    auth/register/            # Registrering av ny bruker
    profile/                  # Hent enkeltprofil
    edit-profile/             # Oppdater profil
    membercards/              # Sok i medlemmer
    whitelist/                # Godkjente e-poster
    alumni/                   # Hent alumni
    medlemmer/                # Hent aktive medlemmer
    admin/
      add-member/             # Legg til medlem
      delete-member/          # Slett medlem
      export-members/         # CSV-eksport
      member-stats/           # Statistikk med Firebase Auth-sjekk
      site-content/           # Rediger sideinnhold

components/
  AdminContentEditor.jsx      # Innholdsredigering for admin
  AlumniList.jsx              # Alumni-visning med paginering
  Feed.jsx                    # Hovedfeed med sok og filtrering
  Footer.jsx                  # Footer
  MainNav.jsx                 # Navigasjon (offentlig)
  MemberCard.jsx              # Enkelt medlemskort
  MemberCardList.jsx          # Liste av medlemskort
  Nav.jsx                     # Navigasjon (connect)
  Profile.jsx                 # Profilvisning
  RootLayoutClient.jsx        # Klient-layout wrapper

utils/
  database.js                 # Firebase klient-SDK (auth, db)
  firebaseAdmin.js            # Firebase Admin SDK (server-side)
  members.js                  # Hjelperutiner for medlemslister
```

## API-ruter

Alle API-ruter bruker Firebase Admin SDK for serverstabilitet pa Vercel.

| Rute | Metode | Beskrivelse |
|------|--------|-------------|
| `/api/auth/register` | POST | Verifiserer ny bruker, setter `registeredAt` |
| `/api/profile` | GET | Henter profil etter ID |
| `/api/edit-profile` | POST | Oppdaterer profil, setter `updatedAt`/`updatedBy` |
| `/api/membercards` | GET | Sok i alle medlemmer |
| `/api/whitelist` | GET | Henter godkjente e-poster for registrering |
| `/api/alumni` | GET | Henter alumni sortert etter opptak |
| `/api/medlemmer` | GET | Henter aktive medlemmer |
| `/api/admin/add-member` | POST | Legger til nytt medlem + whitelist |
| `/api/admin/delete-member` | DELETE | Sletter medlem, auth-bruker og whitelist |
| `/api/admin/export-members` | GET | Eksporterer alle medlemmer som CSV |
| `/api/admin/member-stats` | GET | Statistikk med Firebase Auth-brukerliste |
| `/api/admin/site-content` | GET/POST | Hent/oppdater redigerbart sideinnhold |

## Admin-funksjoner

### Statistikk-fane

Sjekker direkte mot Firebase Auth hvem som har opprettet brukerkonto. Viser:
- Totalt i systemet, registrerte brukere, oppdateringsrate
- Fordeling per opptakskull med sorterbare kolonner
- Liste over medlemmer uten brukerkonto
- Liste over brukere som ikke har oppdatert profilen selv

### Profilsporing

- `registeredAt` - settes nar bruker oppretter konto eller logger inn forste gang
- `updatedAt` - settes ved hver profiloppdatering
- `updatedBy` - `"self"` hvis brukeren oppdaterte selv, `"admin"` hvis admin oppdaterte

## Deploy

Prosjektet deployes automatisk via Vercel. Push til `main` for produksjon.

Sjekk at alle miljovariabler er satt i Vercel Dashboard under Settings > Environment Variables.
