import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import { revalidateMembers } from "@lib/server/cache";
import { json } from "@lib/server/auth";

const GENERIC_DENY =
  "Vi fant ikke e-postadressen blant godkjente medlemmer. Ta kontakt med styret hvis du mener dette er feil.";

/**
 * Oppretter konto for en godkjent e-post.
 *
 * Whitelist-sjekken gjøres her på serveren, slik at listen over godkjente
 * adresser aldri sendes til nettleseren. Kontoen kobles til medlemsraden med
 * en gang.
 */
export async function POST(request) {
  try {
    const { email, password } = await request.json();
    const normalized = String(email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return json({ error: "Ugyldig e-postadresse." }, 400);
    }
    if (typeof password !== "string" || password.length < 8) {
      return json({ error: "Passordet må ha minst 8 tegn." }, 400);
    }

    const supabase = getSupabaseAdmin();

    const { data: allowed } = await supabase
      .from("whitelist")
      .select("id")
      .eq("email", normalized)
      .maybeSingle();
    if (!allowed) return json({ error: GENERIC_DENY }, 403);

    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: normalized,
      password,
      email_confirm: true,
    });

    if (createError) {
      if (/already|registered|exists/i.test(createError.message)) {
        return json(
          {
            error:
              "Det finnes allerede en konto med denne e-posten. Logg inn, eller bruk «Glemt passord?» hvis du ikke husker passordet.",
          },
          409
        );
      }
      console.error("Feil ved oppretting av bruker:", createError);
      return json({ error: "Kunne ikke opprette kontoen. Prøv igjen." }, 500);
    }

    const { data: member } = await supabase
      .from("members")
      .select('id, "registeredAt"')
      .eq("mail", normalized)
      .maybeSingle();

    if (member) {
      await supabase
        .from("members")
        .update({
          user_id: created.user.id,
          ...(member.registeredAt ? {} : { registeredAt: new Date().toISOString() }),
        })
        .eq("id", member.id);
      revalidateMembers();
      revalidatePath("/connect");
    }

    return json({ message: "Kontoen er opprettet." }, 201);
  } catch (error) {
    console.error("Feil ved registrering:", error);
    return json({ error: "Noe gikk galt ved registreringen. Prøv igjen." }, 500);
  }
}
