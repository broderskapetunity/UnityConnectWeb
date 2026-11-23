import { requireAdmin } from "@lib/server/auth";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import { revalidateMembers } from "@lib/server/cache";

export async function DELETE(request) {
  const { ctx, error: authError } = await requireAdmin(request);
  if (authError) return authError;

  try {
    let payload = {};
    try {
      payload = await request.json();
    } catch {
      payload = {};
    }

    const { memberId, email } = payload;

    if (!memberId) {
      return new Response(
        JSON.stringify({ error: "Mangler medlems-ID." }),
        { status: 400 }
      );
    }

    if (ctx.member?.id === memberId) {
      return new Response(
        JSON.stringify({ error: "Du kan ikke slette din egen bruker herfra." }),
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: member, error: fetchError } = await supabase
      .from("members")
      .select("id, mail, user_id")
      .eq("id", memberId)
      .maybeSingle();

    if (fetchError) {
      console.error("Feil ved oppslag:", fetchError);
      return new Response(
        JSON.stringify({ error: "Kunne ikke hente medlem." }),
        { status: 500 }
      );
    }

    const memberEmail = (member?.mail || email || "").trim().toLowerCase();

    if (!member) {
      // Medlem fantes ikke — rydd whitelist hvis e-post er angitt
      if (memberEmail) {
        await supabase.from("whitelist").delete().eq("email", memberEmail);
      }
      return new Response(
        JSON.stringify({ error: "Medlem ble ikke funnet." }),
        { status: 404 }
      );
    }

    // Slett auth-bruker hvis koblet
    if (member.user_id) {
      const { error: authError } = await supabase.auth.admin.deleteUser(
        member.user_id
      );
      if (authError && authError.message !== "User not found") {
        console.error("Feil ved sletting av auth-bruker:", authError);
      }
    } else if (memberEmail) {
      // Fallback: prøv å finne auth-bruker ved e-post
      const { data } = await supabase.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      const found = (data?.users || []).find(
        (u) => (u.email || "").toLowerCase() === memberEmail
      );
      if (found) {
        await supabase.auth.admin.deleteUser(found.id);
      }
    }

    // Slett medlemsrad
    const { error: deleteError } = await supabase
      .from("members")
      .delete()
      .eq("id", memberId);
    if (deleteError) {
      console.error("Feil ved sletting:", deleteError);
      return new Response(
        JSON.stringify({ error: "Kunne ikke slette medlem." }),
        { status: 500 }
      );
    }

    // Fjern fra whitelist
    if (memberEmail) {
      await supabase.from("whitelist").delete().eq("email", memberEmail);
    }

    revalidateMembers();
    revalidatePath("/medlemmer");
    revalidatePath("/alumni");
    revalidatePath("/connect");

    return new Response(
      JSON.stringify({ message: "Medlem slettet." }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved sletting av medlem:", error.message);
    return new Response(
      JSON.stringify({ error: "Kunne ikke slette medlem." }),
      { status: 500 }
    );
  }
}
