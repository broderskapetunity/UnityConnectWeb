import { requireAdmin } from "@lib/server/auth";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";

export async function GET(request) {
  const { error: authError } = await requireAdmin(request);
  if (authError) return authError;

  try {
    const supabase = getSupabaseAdmin();

    const { data: members, error: memberError } = await supabase
      .from("members")
      .select("*");
    if (memberError) throw new Error(memberError.message);

    // Hent alle Supabase Auth-brukere (paginert)
    const registeredEmails = new Set();
    let page = 1;
    while (true) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: 1000,
      });
      if (error) throw new Error(error.message);
      const users = data?.users || [];
      for (const u of users) {
        if (u.email) registeredEmails.add(u.email.toLowerCase());
      }
      if (users.length < 1000) break;
      page += 1;
    }

    const membersWithStatus = (members || []).map((m) => ({
      id: m.id,
      firstName: m.firstName,
      lastName: m.lastName,
      mail: m.mail,
      status: m.status,
      admissionDate: m.admissionDate,
      hasAuthAccount: registeredEmails.has((m.mail || "").toLowerCase()),
      updatedAt: m.updatedAt || null,
      updatedBy: m.updatedBy || null,
    }));

    return new Response(JSON.stringify({ members: membersWithStatus }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Feil ved henting av medlemsstatistikk:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
