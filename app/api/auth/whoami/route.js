import { getSupabaseAdmin } from "@utils/supabaseAdmin";

const SUPER_ADMIN_EMAIL = "vetle0202@hotmail.no";

/**
 * Returnerer informasjon om innlogget bruker:
 *   { authUser: { id, email }, member: {...}, isAdmin: bool }
 *
 * Klienten sender Supabase access-token i Authorization-header.
 */
export async function GET(request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Mangler tilgangstoken." }),
        { status: 401 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: userData, error } = await supabase.auth.getUser(token);
    if (error || !userData?.user) {
      return new Response(
        JSON.stringify({ error: "Ugyldig tilgangstoken." }),
        { status: 401 }
      );
    }

    const email = (userData.user.email || "").toLowerCase();

    const { data: member } = await supabase
      .from("members")
      .select(
        'id, "firstName", "lastName", mail, "boardRole", status, "isAdmin", "profilePicture"'
      )
      .eq("mail", email)
      .maybeSingle();

    const isAdmin =
      email === SUPER_ADMIN_EMAIL || member?.isAdmin === true;

    return new Response(
      JSON.stringify({
        authUser: { id: userData.user.id, email: userData.user.email },
        member: member || null,
        isAdmin,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil i whoami:", error.message);
    return new Response(
      JSON.stringify({ error: "Uventet feil." }),
      { status: 500 }
    );
  }
}
