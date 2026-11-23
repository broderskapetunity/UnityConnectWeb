import "server-only";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let cachedAdmin = null;

/**
 * Returnerer Supabase-klient som bruker service-role-nøkkelen.
 * Skal KUN brukes på server-side (API-ruter, server actions, scripts).
 *
 * Service-role bypasser Row Level Security – all autorisasjonslogikk må
 * gjøres i applikasjonen før denne brukes.
 */
export function getSupabaseAdmin() {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new Error(
      "Supabase service-role mangler. Sett NEXT_PUBLIC_SUPABASE_URL og SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  if (!cachedAdmin) {
    cachedAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedAdmin;
}
