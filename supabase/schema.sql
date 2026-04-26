-- =============================================================================
-- Broderskapet Unity – Supabase schema (migrated from Firebase / Firestore)
--
-- Kjør hele filen i Supabase SQL Editor. Den oppretter:
--   - members        (medlemsprofiler, samme felter som Firestore)
--   - whitelist      (godkjente e-poster for registrering)
--   - site_content   (én rad per redigerbar offentlig side)
--   - indekser, RLS, oppdateringstrigger og en hjelpe-RPC for whoami
--
-- All tilgang fra applikasjonen går via service-role i API-rutene; RLS er
-- skrudd på med default-deny slik at hverken anon eller authenticated kan
-- lese eller skrive direkte fra nettleseren.
-- =============================================================================

create extension if not exists "uuid-ossp";

-- =============================================================================
-- members
-- =============================================================================
create table if not exists public.members (
  id uuid primary key default uuid_generate_v4(),

  -- Lenke til Supabase Auth (settes ved import / registrering, lookup gjøres
  -- fortsatt via mail for bakoverkompatibilitet)
  user_id uuid references auth.users(id) on delete set null,

  -- Identitet
  "firstName" text default '',
  "lastName" text default '',

  -- Kontakt
  mail text unique,
  "alternativeMail" text default '',
  number text default '',
  mail_hide boolean default false,
  "alternativeMail_hide" boolean default false,
  number_hide boolean default false,

  -- Adresse
  address text default '',
  "postalCode" text default '',
  city text default '',
  hometown text default '',
  address_hide boolean default false,
  "postalCode_hide" boolean default false,
  city_hide boolean default false,

  -- Personalia
  "birthDate" text default '',
  "admissionDate" text default '',
  status text default 'Medlem',
  graduation text default '',

  -- Akademisk
  study text default '',
  exchange text default '',

  -- Lister
  workplace text[] default '{}',
  "earlierWorkplace" text[] default '{}',
  position text[] default '{}',
  "earlierPositions" text[] default '{}',
  properties text[] default '{}',

  -- Annet
  samfunnet text default '',
  "accountNumber" text default '',
  "boardRole" text default '',
  "isAdmin" boolean default false,

  -- Sosiale lenker
  x text default '',
  instagram text default '',
  facebook text default '',
  "linkedIn" text default '',

  -- Profilbilde (base64 data-URL eller storage-URL)
  "profilePicture" text,

  -- Metadata
  "registeredAt" timestamptz,
  "updatedAt" timestamptz default now(),
  "updatedBy" text default '',
  created_at timestamptz default now()
);

create index if not exists members_mail_idx on public.members(mail);
create index if not exists members_status_idx on public.members(status);
create index if not exists members_admission_idx on public.members("admissionDate");
create index if not exists members_user_id_idx on public.members(user_id);
create index if not exists members_board_role_idx on public.members("boardRole");

-- =============================================================================
-- whitelist  (godkjente e-poster for registrering)
-- =============================================================================
create table if not exists public.whitelist (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  added_at timestamptz default now()
);

create index if not exists whitelist_email_idx on public.whitelist(email);

-- =============================================================================
-- site_content  (én rad per offentlig side som kan redigeres fra admin)
-- =============================================================================
create table if not exists public.site_content (
  page text primary key,             -- 'infovors' | 'soknad' | 'om-oss' | 'veldedighet' | 'frontpage'
  data jsonb not null default '{}',
  updated_at timestamptz default now()
);

-- =============================================================================
-- Triggers
-- =============================================================================
-- Auto-oppdater updatedAt ved hver row-endring i members
create or replace function public.set_member_updated_at()
returns trigger as $$
begin
  new."updatedAt" = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists members_updated_at on public.members;
create trigger members_updated_at
  before update on public.members
  for each row
  execute function public.set_member_updated_at();

-- Auto-oppdater updated_at i site_content
create or replace function public.set_site_content_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists site_content_updated_at on public.site_content;
create trigger site_content_updated_at
  before update on public.site_content
  for each row
  execute function public.set_site_content_updated_at();

-- =============================================================================
-- RLS – default deny. All applikasjonstrafikk går via service-role i API-ruter.
-- =============================================================================
alter table public.members      enable row level security;
alter table public.whitelist    enable row level security;
alter table public.site_content enable row level security;

-- Ingen policies = ingen tilgang for anon/authenticated. Service-role bypasser
-- RLS automatisk. Det matcher dagens Firebase-sikkerhetsmodell der API-rutene
-- gjør all tilgangskontroll.
