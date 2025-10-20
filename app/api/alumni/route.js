import { getAlumniMembers } from "@utils/members";

export async function GET() {
  try {
    const sortedMembers = await getAlumniMembers();

    return new Response(JSON.stringify({ members: sortedMembers }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}

