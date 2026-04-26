#!/usr/bin/env node
/**
 * Migrer alt fra Firebase til Supabase.
 *
 * Krever .env.local med:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   FIREBASE_SERVICE_ACCOUNT (eller firebase-secrets.json i roten)
 *
 * Kjør: node scripts/migrate-from-firebase.mjs
 *
 * Strategi for AUTH:
 *   - Vi henter alle Firebase Auth-brukere og lagrer Firebase-passord-hash + salt
 *     i hver Supabase-brukers `raw_user_meta_data.firebase_password_hash`.
 *   - Brukerne opprettes i Supabase med en sikker tilfeldig token som
 *     placeholder-passord.
 *   - Ved første innlogging etter migrering oppdager sign-in-API-et at brukeren
 *     ikke har et fungerende Supabase-passord, validerer mot Firebase og setter
 *     Supabase-passordet til det brukeren skrev. Etter den ene innloggingen er
 *     brukeren fullstendig migrert.
 *
 * Resultatet er at brukeren ikke merker noe.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { createClient } from "@supabase/supabase-js";

// === Last .env.local manuelt (ikke alle Node-versjoner laster den automatisk) ===
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim();
    }
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE) {
  console.error("Mangler NEXT_PUBLIC_SUPABASE_URL eller SUPABASE_SERVICE_ROLE_KEY i .env.local");
  process.exit(1);
}

// === Init Firebase Admin ===
function loadFirebaseServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }
  const local = path.resolve(process.cwd(), "firebase-secrets.json");
  if (fs.existsSync(local)) {
    return JSON.parse(fs.readFileSync(local, "utf-8"));
  }
  throw new Error(
    "Fant ingen Firebase service-account. Sett FIREBASE_SERVICE_ACCOUNT eller plasser firebase-secrets.json i prosjektroten."
  );
}

if (getApps().length === 0) {
  initializeApp({ credential: cert(loadFirebaseServiceAccount()) });
}

const fbAuth = getAdminAuth();
const fbDb = getFirestore();

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// === Helpers ===
function log(emoji, msg) {
  console.log(`${emoji} ${msg}`);
}

const DRY_RUN = process.argv.includes("--dry-run");
if (DRY_RUN) log("🧪", "DRY RUN — ingen skriving til Supabase");

// Felt vi vet om i Firestore-dokumentene. Disse mapper 1:1 til kolonner i
// Supabase-skjemaet (camelCase i begge).
const MEMBER_FIELDS = [
  "firstName",
  "lastName",
  "mail",
  "alternativeMail",
  "number",
  "mail_hide",
  "alternativeMail_hide",
  "number_hide",
  "address",
  "postalCode",
  "city",
  "hometown",
  "address_hide",
  "postalCode_hide",
  "city_hide",
  "birthDate",
  "admissionDate",
  "status",
  "graduation",
  "study",
  "exchange",
  "samfunnet",
  "accountNumber",
  "boardRole",
  "isAdmin",
  "x",
  "instagram",
  "facebook",
  "linkedIn",
  "profilePicture",
  "registeredAt",
  "updatedAt",
  "updatedBy",
];

const ARRAY_FIELDS = [
  "workplace",
  "earlierWorkplace",
  "position",
  "earlierPositions",
  "properties",
];

function normalizeMember(doc) {
  const data = doc.data ? doc.data() : doc;
  const out = {};

  for (const field of MEMBER_FIELDS) {
    if (data[field] !== undefined && data[field] !== null) {
      out[field] = data[field];
    }
  }

  for (const field of ARRAY_FIELDS) {
    const v = data[field];
    if (Array.isArray(v)) {
      out[field] = v;
    } else if (typeof v === "string" && v.trim() !== "") {
      out[field] = v.split(",").map((s) => s.trim()).filter(Boolean);
    } else {
      out[field] = [];
    }
  }

  // Normaliser e-post (alltid lowercase)
  if (out.mail) out.mail = String(out.mail).trim().toLowerCase();

  // Sett default-status hvis mangler
  if (!out.status) out.status = "Medlem";

  return out;
}

// === STEG 1: Hent alle data fra Firebase ===
async function exportFirebase() {
  log("📥", "Henter Firebase Auth-brukere...");
  const fbUsers = [];
  let pageToken;
  do {
    const result = await fbAuth.listUsers(1000, pageToken);
    fbUsers.push(...result.users);
    pageToken = result.pageToken;
  } while (pageToken);
  log("   ", `→ ${fbUsers.length} Auth-brukere`);

  log("📥", "Henter Firestore members...");
  const membersSnap = await fbDb.collection("members").get();
  const members = membersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  log("   ", `→ ${members.length} medlemmer`);

  log("📥", "Henter Firestore whitelist...");
  const wlSnap = await fbDb.collection("whitelist").get();
  const whitelist = wlSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  log("   ", `→ ${whitelist.length} whitelist-oppføringer`);

  log("📥", "Henter Firestore siteContent...");
  const scSnap = await fbDb.collection("siteContent").get();
  const siteContent = scSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  log("   ", `→ ${siteContent.length} side-innhold`);

  return { fbUsers, members, whitelist, siteContent };
}

// === STEG 2: Importer Auth-brukere til Supabase ===
async function migrateAuthUsers(fbUsers) {
  log("🔐", "Oppretter Supabase Auth-brukere...");
  const emailToSupabaseId = new Map();
  let created = 0;
  let skipped = 0;
  let failed = 0;

  for (const u of fbUsers) {
    const email = (u.email || "").trim().toLowerCase();
    if (!email) {
      skipped++;
      continue;
    }

    if (DRY_RUN) {
      created++;
      continue;
    }

    // Check om brukeren allerede finnes i Supabase (idempotent rerun)
    const existing = await supabase.auth.admin.listUsers({ page: 1, perPage: 1, email });
    let userId = existing?.data?.users?.find((x) => x.email === email)?.id;

    if (!userId) {
      // Opprett ny bruker med tilfeldig placeholder-passord. Det ekte passordet
      // settes inn ved første innlogging (sign-in-API faller tilbake til
      // Firebase, verifiserer der, og oppdaterer Supabase-passordet).
      const placeholder = crypto.randomBytes(32).toString("hex");
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password: placeholder,
        email_confirm: true,
        user_metadata: {
          firebase_uid: u.uid,
          // Lagre Firebase-passord-hash + salt for evt. fremtidig bruk.
          // Disse er allerede salt+hash; fungerer ikke uten signer_key/separator
          // som settes globalt i Firebase-prosjektet.
          firebase_password_hash: u.passwordHash || null,
          firebase_password_salt: u.passwordSalt || null,
          // Flagg som forteller sign-in-API at brukeren ennå ikke har bekreftet
          // sitt egentlige passord i Supabase.
          needs_firebase_fallback: true,
        },
      });
      if (error) {
        console.error(`   ✗ ${email}: ${error.message}`);
        failed++;
        continue;
      }
      userId = data.user.id;
      created++;
    } else {
      skipped++;
    }

    emailToSupabaseId.set(email, userId);
  }

  log("   ", `→ Opprettet: ${created}, allerede fantes: ${skipped}, feilet: ${failed}`);
  return emailToSupabaseId;
}

// === STEG 3: Importer members ===
async function migrateMembers(members, emailToSupabaseId) {
  log("👥", "Skriver members til Supabase...");
  let inserted = 0;
  let updated = 0;
  let failed = 0;

  for (const m of members) {
    const normalized = normalizeMember(m);
    if (!normalized.mail) {
      console.warn(`   ⚠ Hopper over medlem uten mail: ${m.id}`);
      failed++;
      continue;
    }

    const supabaseUserId = emailToSupabaseId.get(normalized.mail) || null;
    const row = {
      ...normalized,
      user_id: supabaseUserId,
    };

    if (DRY_RUN) {
      inserted++;
      continue;
    }

    // Bruk upsert på mail (unique) slik at scriptet er idempotent
    const { error } = await supabase
      .from("members")
      .upsert(row, { onConflict: "mail" });

    if (error) {
      console.error(`   ✗ ${normalized.mail}: ${error.message}`);
      failed++;
    } else {
      inserted++;
    }
  }

  log("   ", `→ Skrevet: ${inserted}, feilet: ${failed}`);
}

// === STEG 4: Importer whitelist ===
async function migrateWhitelist(whitelist) {
  log("📋", "Skriver whitelist til Supabase...");
  if (whitelist.length === 0) {
    log("   ", "→ Ingen oppføringer.");
    return;
  }

  const rows = whitelist
    .map((w) => ({ email: (w.email || "").trim().toLowerCase() }))
    .filter((w) => w.email);

  if (DRY_RUN) {
    log("   ", `→ ${rows.length} klare for skriving`);
    return;
  }

  const { error } = await supabase
    .from("whitelist")
    .upsert(rows, { onConflict: "email" });

  if (error) {
    console.error(`   ✗ ${error.message}`);
  } else {
    log("   ", `→ ${rows.length} skrevet`);
  }
}

// === STEG 5: Importer site_content ===
async function migrateSiteContent(siteContent) {
  log("📄", "Skriver site_content til Supabase...");
  for (const sc of siteContent) {
    const { id, ...data } = sc;
    if (DRY_RUN) {
      log("   ", `→ ${id} (dry)`);
      continue;
    }
    const { error } = await supabase
      .from("site_content")
      .upsert({ page: id, data }, { onConflict: "page" });
    if (error) {
      console.error(`   ✗ ${id}: ${error.message}`);
    } else {
      log("   ", `→ ${id}`);
    }
  }
}

// === Run ===
(async () => {
  try {
    const { fbUsers, members, whitelist, siteContent } = await exportFirebase();
    const emailMap = await migrateAuthUsers(fbUsers);
    await migrateMembers(members, emailMap);
    await migrateWhitelist(whitelist);
    await migrateSiteContent(siteContent);
    log("✅", "Migrering ferdig!");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ Migrering feilet:", err);
    process.exit(1);
  }
})();
