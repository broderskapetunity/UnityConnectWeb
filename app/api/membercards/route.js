import { getAdminDb } from "@utils/firebaseAdmin";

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

    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection("members").get();

    if (snapshot.empty) {
      return new Response(JSON.stringify({ members: [] }), { status: 200 });
    }

    const members = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const filteredMembers = search
      ? members.filter((member) =>
          Object.entries(member).some(([key, value]) => {
            if (key === "profilePicture") return false;
            if (typeof value === "string") {
              return value.toLowerCase().includes(search);
            }
            if (Array.isArray(value)) {
              return value.some(
                (item) =>
                  typeof item === "string" &&
                  item.toLowerCase().includes(search)
              );
            }
            return false;
          })
        )
      : members;

    const sortedMembers = filteredMembers.sort((a, b) => {
      const dateA = parseAdmissionDate(a.admissionDate);
      const dateB = parseAdmissionDate(b.admissionDate);
      return dateB - dateA;
    });

    return new Response(JSON.stringify({ members: sortedMembers }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
