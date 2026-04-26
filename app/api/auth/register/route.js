import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@utils/supabaseAdmin";
import { revalidateMembers } from "@utils/cache";

/**
 * Kalles fra sign-up-flyten etter at en ny Supabase-bruker er opprettet.
 * Sender med Supabase access-token for å verifisere at brukeren er ekte,
 * og setter `registeredAt` på medlemsdokumentet hvis det finnes.
 */
export async function POST(req) {
  try {
    const { accessToken } = await req.json();

    if (!accessToken) {
      return new Response(
        JSON.stringify({ error: "Tilgangstoken mangler." }),
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Verifiser tokenet og hent ut bruker
    const { data: userData, error: userError } = await supabase.auth.getUser(
      accessToken
    );
    if (userError || !userData?.user) {
      return new Response(
        JSON.stringify({ error: "Ugyldig tilgangstoken." }),
        { status: 401 }
      );
    }

    const email = (userData.user.email || "").trim().toLowerCase();

    if (email) {
      try {
        const { data: member } = await supabase
          .from("members")
          .select("id, registeredAt, user_id")
          .eq("mail", email)
          .maybeSingle();

        if (member) {
          const updates = { user_id: userData.user.id };
          if (!member.registeredAt) {
            updates.registeredAt = new Date().toISOString();
          }
          await supabase
            .from("members")
            .update(updates)
            .eq("id", member.id);
          revalidateMembers();
          revalidatePath("/medlemmer");
          revalidatePath("/alumni");
          revalidatePath("/connect");
        }
      } catch (err) {
        console.error("Kunne ikke sette registeredAt:", err);
      }
    }

    return new Response(
      JSON.stringify({ message: "Verifisering vellykket" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved registrering:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
