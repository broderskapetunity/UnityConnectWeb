import { getAuthContext, json } from "@utils/serverAuth";

/**
 * Returnerer { authUser, member, isAdmin } for innlogget bruker.
 * Klienten sender Supabase access-token i Authorization-headeren.
 */
export async function GET(request) {
  try {
    const ctx = await getAuthContext(request);
    if (!ctx) return json({ error: "Ugyldig eller manglende tilgangstoken." }, 401);

    return json({
      authUser: { id: ctx.user.id, email: ctx.user.email },
      member: ctx.member,
      isAdmin: ctx.isAdmin,
    });
  } catch (error) {
    console.error("Feil i whoami:", error.message);
    return json({ error: "Uventet feil." }, 500);
  }
}
