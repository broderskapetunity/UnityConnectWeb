import { getAlumniMembers } from "@utils/members";

export async function GET() {
  try {
    const alumni = await getAlumniMembers();
    return new Response(JSON.stringify(alumni), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av alumni:", error);
    return new Response(
      JSON.stringify({ error: "Kunne ikke hente alumnilisten. Prøv igjen." }),
      { status: 500 }
    );
  }
}
