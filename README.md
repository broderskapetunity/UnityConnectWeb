# UnityConnect Web

Nettside for **Broderskapet Unity** ved NMBU: offentlig nettside, medlemsportal
(`/connect`) og adminpanel.

- **Rammeverk:** Next.js 16 (App Router, Turbopack)
- **Database og innlogging:** Supabase (Postgres + Auth)
- **Styling:** Tailwind CSS 3 + egne stilark i `styles/`
- **Hosting:** Vercel – push til `main` deployer automatisk

## Kom i gang

Krever Node.js 22.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # produksjonsbygg
npm run lint
```

Lag `.env.local` i prosjektroten:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<prosjekt>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...     # kun server, aldri i klienten

# Valgfritt
SUPER_ADMIN_EMAILS=navn@eksempel.no          # kommaseparert, alltid admin
FIREBASE_API_KEY=AIza...                     # se «Firebase-fallback» under
```

## Struktur

```
app/
  layout.jsx                 rot: <html>, fonter, metadata, JSON-LD
  (site)/                    offentlige sider, felles nav/footer
    page.jsx                 forsiden
    om-oss/ veldedighet/ medlemmer/ alumni/ infovors/ soknad/
  connect/                   medlemsportal (egen layout + AuthProvider)
    (auth)/sign-in, sign-up  innlogging og registrering
    reset/                   nytt passord fra e-postlenke
    profile/, edit-profile/  profil
    admin/                   adminpanel
  api/
    auth/                    whoami, sign-up, firebase-fallback
    membercards/ profile/    medlemskatalog (krever innlogging)
    edit-profile/            lagre profil (egen, eller admin)
    members/[id]/photo/      profilbilder med lang cache
    admin/                   kun admin
  fonts/                     Inter og Playfair Display (lokale filer)
  icon.png, apple-icon.png, favicon.ico, opengraph-image.jpg
  manifest.js, robots.js, sitemap.js
components/
  site/                      MainNav, SiteFooter, MemberTile, AlumniList, InstagramEmbed
  connect/                   Nav, Footer, Feed, MemberCard, Profile, AdminContentEditor
lib/
  server/                    kun på serveren («server-only»)
    auth.js                  requireMember / requireAdmin for API-ruter
    supabaseAdmin.js         Supabase med service-role-nøkkel
    cache.js                 cache rundt Supabase-spørringer
    pageContent.js           getPageContent(side) for redigerbare sider
    members.js, isr.js
  client/                    kun i nettleseren
    supabase.js              Supabase-klient for innlogging
    useAuth.js               AuthProvider, useAuth(), authFetch()
    useRefetchOnFocus.js, image.js
  defaultContent.js          standardtekst for redigerbare sider (sider + editor)
  memberView.js              hvilke medlemsfelt som vises til hvem
  content.js, seo.jsx
styles/                      globals.css + ett stilark per område
supabase/                    schema.sql, storage.sql og templates/ (e-postmaler)
```

## Tilgang og personvern

Databasen har RLS på uten policies, så nettleseren får aldri lese tabellene
direkte. All tilgang går gjennom API-rutene med service-role-nøkkelen, og
**hver rute sjekker selv hvem som spør**:

- `requireMember` – innlogget og registrert som medlem (ikke ekskludert)
- `requireAdmin` – `members.isAdmin` eller e-post i `SUPER_ADMIN_EMAILS`

Klienten bruker `authFetch()` fra `lib/client/useAuth.js`, som legger ved tokenet.

`lib/memberView.js` bestemmer hva som sendes ut:

| Hvem | Får se |
|------|--------|
| Offentlige sider | navn, bilde, studie, hjemsted, fødselsår, styrerolle, sosiale lenker |
| Andre medlemmer | profilen, men uten felt medlemmet har skjult, og aldri kontonummer |
| Medlemmet selv / admin | alt |

Nye API-ruter må starte med `requireMember` eller `requireAdmin` fra `lib/server/auth.js`.

Registrering (`/api/auth/sign-up`) sjekker godkjente e-poster på serveren;
listen sendes aldri til nettleseren. **Anbefalt:** slå av «Allow new users to
sign up» i Supabase (Authentication → Providers → Email). Kontoer opprettes
uansett via service-role, og det stenger muligheten for å lage kontoer direkte
mot Supabase.

## Caching og ytelse

- Offentlige sider er statiske (ISR, `revalidate = 3600`). Når noe lagres i
  adminpanelet eller en profil endres, kalles `revalidatePath`/`revalidateTag`,
  og siden oppdateres med en gang.
- Feiler databasen mens en side fornyes, beholdes forrige versjon
  (`lib/server/isr.js`).
- Profilbilder ligger som base64 i `members.profilePicture`, men serveres via
  `/api/members/[id]/photo?v=…` med «immutable»-cache, ikke inne i HTML.
- Fonter lastes fra `app/fonts` med `next/font/local` – ingen eksterne kall.

## Overlevering

Se [docs/overlevering.md](docs/overlevering.md) for hvilke kontoer og tjenester
nettsiden består av, og hvordan den flyttes til en ny webansvarlig.

## Firebase-fallback

Brukere som ble flyttet fra Firebase har et tilfeldig passord i Supabase til
de logger inn første gang. Da sjekker `/api/auth/firebase-fallback` passordet
mot Firebase og setter det i Supabase (bare for brukere med
`needs_firebase_fallback: true`).

Når alle har logget inn (eller fått nytt passord via «Glemt passord?»), kan
ruten og `FIREBASE_API_KEY` fjernes.
