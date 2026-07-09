import { getCachedAllMembers } from "@utils/cache";

function parseAdmissionDate(str) {
  if (typeof str !== "string") return new Date(0);
  const match = str.trim().match(/^(\d{4})([HV])$/i);
  if (!match) return new Date(0);
  const year = parseInt(match[1], 10);
  const semester = match[2].toUpperCase() === "V" ? 6 : 0;
  return new Date(year, semester, 1);
}

export async function GET(req) {
  try {
    const url = new URL(req.url, `http://${req.headers.get("host")}`);
    const search = url.searchParams.get("search")?.toLowerCase() || "";

    const members = await getCachedAllMembers();

    const filteredMembers = search
      ? members.filter((member) =>
          Object.entries(member).some(([key, value]) => {
            if (key === "profilePicture") return false;
            if (typeof value === "string") return value.toLowerCase().includes(search);
            if (Array.isArray(value)) {
              return value.some((item) => typeof item === "string" && item.toLowerCase().includes(search));
            }
            return false;
          })
        )
      : members;

    const sortedMembers = filteredMembers.sort(
      (a, b) => parseAdmissionDate(b.admissionDate) - parseAdmissionDate(a.admissionDate)
    );

    return new Response(JSON.stringify({ members: sortedMembers }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error);
    return new Response(
      JSON.stringify({ error: "Kunne ikke hente medlemmene. Prøv igjen." }),
      { status: 500 }
    );
  }
}
