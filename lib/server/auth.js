import "server-only";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";

// Kan overstyres med SUPER_ADMIN_EMAILS (kommaseparert) i miljøvariablene.
const SUPER_ADMIN_EMAILS = (process.env.SUPER_ADMIN_EMAILS || "vetle0202@hotmail.no")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const isExcluded = (status) => {
  const s = (status || "").toLowerCase();
  return s === "ekskludert" || s === "exkludert";
};

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/**
 * Leser Supabase access-token fra Authorization-headeren, verifiserer det og
 * slår opp medlemsraden som hører til e-posten.
 *
 * Returnerer { user, member, isAdmin } eller null hvis tokenet mangler/er ugyldig.
 */
export async function getAuthContext(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;

  const user = data.user;
  const email = (user.email || "").trim().toLowerCase();

  const { data: member } = await supabase
    .from("members")
    .select('id, "firstName", "lastName", mail, "boardRole", status, "isAdmin", "updatedAt"')
    .eq("mail", email)
    .maybeSingle();

  const isAdmin = SUPER_ADMIN_EMAILS.includes(email) || member?.isAdmin === true;

  return { user, email, member: member || null, isAdmin };
}

/**
 * Krever innlogget bruker som er et aktivt medlem (eller admin).
 * Returnerer { ctx } ved suksess, ellers { error: Response }.
 */
export async function requireMember(request) {
  const ctx = await getAuthContext(request);
  if (!ctx) return { error: json({ error: "Du må være logget inn." }, 401) };
  if (ctx.isAdmin) return { ctx };
  if (!ctx.member || isExcluded(ctx.member.status)) {
    return { error: json({ error: "Du har ikke tilgang til medlemsportalen." }, 403) };
  }
  return { ctx };
}

export async function requireAdmin(request) {
  const ctx = await getAuthContext(request);
  if (!ctx) return { error: json({ error: "Du må være logget inn." }, 401) };
  if (!ctx.isAdmin) return { error: json({ error: "Kun for administratorer." }, 403) };
  return { ctx };
}
