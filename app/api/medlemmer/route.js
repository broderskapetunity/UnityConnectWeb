import { getActiveMembers } from "@utils/members";

export async function GET() {
  try {
    const members = await getActiveMembers();
    return new Response(JSON.stringify(members), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error);
    return new Response(
      JSON.stringify({ error: "Kunne ikke hente medlemmene. Prøv igjen." }),
      { status: 500 }
    );
  }
}
