import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";

/**
 * Firebase → Supabase passord-fallback.
 *
 * Etter migreringen har alle gamle brukere en placeholder som passord i
 * Supabase. Når de logger inn for første gang etter migreringen, kaller
 * sign-in-flyten dette endepunktet hvis Supabase-innloggingen feilet.
 *
 *   1. Vi verifiserer e-post + passord mot Firebase Auth via REST API
 *      (krever bare FIREBASE_API_KEY, ikke firebase-admin).
 *   2. Hvis Firebase godtar passordet, bruker vi service-role til å sette
 *      det samme passordet i Supabase via auth.admin.updateUserById.
 *   3. Klienten kan deretter logge inn på vanlig måte mot Supabase.
 *
 * Resultat: brukeren skriver inn samme e-post + passord som før, og er nå
 * fullt migrert i Supabase. Den eneste merkbare endringen er en liten ekstra
 * forsinkelse første gang de logger inn.
 */
export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "E-post og passord er påkrevd." }),
        { status: 400 }
      );
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    if (!apiKey) {
      console.error("FIREBASE_API_KEY mangler i miljøvariablene.");
      return new Response(
        JSON.stringify({ error: "Innlogging er midlertidig utilgjengelig." }),
        { status: 500 }
      );
    }

    // 1. Verifiser passord mot Firebase Auth REST API
    const fbResp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          returnSecureToken: false,
        }),
      }
    );

    if (!fbResp.ok) {
      // Firebase godtok ikke passordet → returner 401 så klienten kan vise feil
      return new Response(
        JSON.stringify({ error: "Feil e-post eller passord." }),
        { status: 401 }
      );
    }

    const normalized = email.trim().toLowerCase();

    // 2. Finn Supabase-bruker via e-post (brukeren ble opprettet av migreringen)
    const supabase = getSupabaseAdmin();
    let supabaseUser = null;
    let page = 1;
    while (!supabaseUser) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: 1000,
      });
      if (error) {
        console.error("Feil ved listUsers:", error);
        return new Response(
          JSON.stringify({ error: "Kunne ikke verifisere bruker." }),
          { status: 500 }
        );
      }
      supabaseUser = (data?.users || []).find(
        (u) => (u.email || "").toLowerCase() === normalized
      );
      if (supabaseUser) break;
      if (!data?.users || data.users.length < 1000) break;
      page += 1;
    }

    if (!supabaseUser) {
      return new Response(
        JSON.stringify({
          error: "Brukeren er ikke migrert. Kontakt en admin.",
        }),
        { status: 404 }
      );
    }

    // Bare brukere som fortsatt venter på migrering. Ellers kunne et gammelt
    // Firebase-passord overskrevet et passord brukeren har byttet til senere.
    if (supabaseUser.user_metadata?.needs_firebase_fallback !== true) {
      return new Response(
        JSON.stringify({ error: "Feil e-post eller passord." }),
        { status: 401 }
      );
    }

    // 3. Sett passord i Supabase + fjern fallback-flagget
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      supabaseUser.id,
      {
        password,
        user_metadata: {
          ...(supabaseUser.user_metadata || {}),
          needs_firebase_fallback: false,
          migrated_at: new Date().toISOString(),
        },
      }
    );

    if (updateError) {
      console.error("Feil ved oppdatering av Supabase-passord:", updateError);
      return new Response(
        JSON.stringify({ error: "Kunne ikke fullføre migrering." }),
        { status: 500 }
      );
    }

    return new Response(JSON.stringify({ migrated: true }), { status: 200 });
  } catch (error) {
    console.error("Feil i firebase-fallback:", error);
    return new Response(
      JSON.stringify({ error: "Uventet feil." }),
      { status: 500 }
    );
  }
}
