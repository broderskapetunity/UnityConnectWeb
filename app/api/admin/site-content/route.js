import { requireAdmin } from "@lib/server/auth";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import { getCachedSiteContent, revalidateSiteContent } from "@lib/server/cache";

const PAGE_TO_PATH = {
  frontpage: "/",
  "om-oss": "/om-oss",
  veldedighet: "/veldedighet",
  infovors: "/infovors",
  soknad: "/soknad",
};

// GET - Hent innhold for en bestemt side
export async function GET(request) {
  const { error: authError } = await requireAdmin(request);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page");

    if (!page) {
      return new Response(
        JSON.stringify({ error: "Mangler 'page' parameter" }),
        { status: 400 }
      );
    }

    const data = await getCachedSiteContent(page);
    return new Response(JSON.stringify({ data: data || null }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av sideinnhold:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}

// POST - Oppdater innhold for en bestemt side
export async function POST(request) {
  const { error: authError } = await requireAdmin(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { page, ...content } = body;

    if (!page || !Object.hasOwn(PAGE_TO_PATH, page)) {
      return new Response(
        JSON.stringify({ error: "Ukjent side." }),
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Slå sammen med eksisterende data slik at delvis oppdatering fungerer
    const { data: existing } = await supabase
      .from("site_content")
      .select("data")
      .eq("page", page)
      .maybeSingle();

    const merged = { ...(existing?.data || {}), ...content };

    const { error } = await supabase
      .from("site_content")
      .upsert(
        { page, data: merged },
        { onConflict: "page" }
      );

    if (error) throw new Error(error.message);

    revalidateSiteContent();
    const path = PAGE_TO_PATH[page];
    if (path) revalidatePath(path);

    return new Response(
      JSON.stringify({ message: "Innhold oppdatert" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved oppdatering av sideinnhold:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
