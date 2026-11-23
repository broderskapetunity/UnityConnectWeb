import { requireAdmin } from "@lib/server/auth";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import { revalidateMembers } from "@lib/server/cache";

export async function POST(req) {
  const { error: authError } = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { firstName, lastName, email, admissionDate } = await req.json();

    if (!firstName || !lastName || !email) {
      return new Response(
        JSON.stringify({ error: "Mangler felter" }),
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (admissionDate && !/^[0-9]{4}[HV]$/.test(admissionDate.trim())) {
      return new Response(
        JSON.stringify({ error: "Opptak må være på formatet ÅÅÅÅH eller ÅÅÅÅV" }),
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Sjekk om e-posten allerede finnes i whitelist
    const { data: wlExists } = await supabase
      .from("whitelist")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();
    if (wlExists) {
      return new Response(
        JSON.stringify({ error: "E-post finnes allerede i whitelist" }),
        { status: 400 }
      );
    }

    // Sjekk om medlem med denne e-posten finnes
    const { data: memberExists } = await supabase
      .from("members")
      .select("id")
      .eq("mail", normalizedEmail)
      .maybeSingle();
    if (memberExists) {
      return new Response(
        JSON.stringify({ error: "Et medlem med denne e-posten finnes allerede" }),
        { status: 400 }
      );
    }

    // Legg til i whitelist
    const { error: wlError } = await supabase
      .from("whitelist")
      .insert({ email: normalizedEmail });
    if (wlError) throw new Error(wlError.message);

    // Opprett medlemsrad
    const { error: memberError } = await supabase.from("members").insert({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      mail: normalizedEmail,
      status: "Medlem",
      admissionDate: admissionDate ? admissionDate.trim() : "",
      isAdmin: false,
    });
    if (memberError) throw new Error(memberError.message);

    revalidateMembers();
    revalidatePath("/medlemmer");
    revalidatePath("/alumni");
    revalidatePath("/connect");

    return new Response(
      JSON.stringify({ message: "Medlem lagt til" }),
      { status: 201 }
    );
  } catch (error) {
    console.error("Feil ved opprettelse av medlem:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
