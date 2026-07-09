import { getCachedMemberById } from "@utils/cache";

export async function GET(req) {
  try {
    const url = new URL(req.url, `http://${req.headers.get("host")}`);
    const id = url.searchParams.get("id");

    if (!id) {
      return new Response(
        JSON.stringify({ error: "ID-parameter er påkrevd." }),
        { status: 400 }
      );
    }

    const member = await getCachedMemberById(id);

    if (!member) {
      return new Response(
        JSON.stringify({
          error: "Fant ikke medlemmet. Det kan ha blitt slettet.",
        }),
        { status: 404 }
      );
    }

    return new Response(JSON.stringify({ member }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av profil:", error);
    return new Response(
      JSON.stringify({ error: "Kunne ikke hente profilen. Prøv igjen." }),
      { status: 500 }
    );
  }
}
