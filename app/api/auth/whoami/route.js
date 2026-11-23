import { getAuthContext, json } from "@lib/server/auth";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import { photoUrl } from "@lib/memberView";

/**
 * Returnerer { authUser, member, isAdmin } for innlogget bruker.
 * Klienten sender Supabase access-token i Authorization-headeren.
 */
export async function GET(request) {
  try {
    const ctx = await getAuthContext(request);
    if (!ctx) return json({ error: "Ugyldig eller manglende tilgangstoken." }, 401);

    let member = ctx.member;
    if (member) {
      const { data } = await getSupabaseAdmin()
        .from("members")
        .select("id")
        .eq("id", member.id)
        .not("profilePicture", "is", null)
        .neq("profilePicture", "")
        .maybeSingle();
      member = { ...member, photoUrl: photoUrl({ ...member, hasPhoto: !!data }) };
    }

    return json({
      authUser: { id: ctx.user.id, email: ctx.user.email },
      member,
      isAdmin: ctx.isAdmin,
    });
  } catch (error) {
    console.error("Feil i whoami:", error.message);
    return json({ error: "Uventet feil." }, 500);
  }
}
