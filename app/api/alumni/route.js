import { getAlumniMembers } from "@utils/members";

export async function GET() {
  try {
    const alumni = await getAlumniMembers();
    return new Response(JSON.stringify(alumni), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av alumni:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
