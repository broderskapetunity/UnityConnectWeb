import { getSupabaseAdmin } from "@utils/supabaseAdmin";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("whitelist").select("email");
    if (error) throw new Error(error.message);

    const emails = (data || [])
      .map((row) => (row.email || "").trim().toLowerCase())
      .filter(Boolean);

    return new Response(JSON.stringify({ emails }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av e-poster:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
