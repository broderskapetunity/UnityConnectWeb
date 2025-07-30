import { db } from "@utils/database";
import { getDocs, collection } from "firebase/firestore";

// Helper to convert admission strings like "2020H" or "2021V" to Date objects
// Within the same year "V" (vår/spring) should be considered newer than "H"
// (høst/autumn). To achieve this we map V to a later month than H when creating
// the Date object.
function parseAdmissionDate(str) {
  if (typeof str !== "string") return new Date(0);
  const match = str.trim().match(/^(\d{4})([HV])$/i);
  if (!match) return new Date(0);
  const year = parseInt(match[1], 10);
  // V for vår (spring) -> later month than H for høst (autumn)
  const semester = match[2].toUpperCase() === "V" ? 6 : 0; // July vs January
  return new Date(year, semester, 1);
}

export async function GET(req) {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const search = url.searchParams.get("search")?.toLowerCase() || "";

    const membersCollection = collection(db, "members");
    const snapshot = await getDocs(membersCollection);

    if (snapshot.empty) {
      return new Response(
        JSON.stringify({ members: [] }),
        { status: 200 }
      );
    }

    // Ekstraher data fra alle dokumenter
    const members = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Hvis søketekst finnes, filtrer medlemmer
    const filteredMembers = search
      ? members.filter((member) =>
          Object.entries(member).some(([key, value]) => {
            // Ekskluder "profilePicture"-feltet
            if (key === "profilePicture") {
              return false;
            }
            // Håndter kun strenger og lister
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

    // Sorter medlemmer etter opptaksdato i samme rekkefølge som alumni-siden
    const sortedMembers = filteredMembers.sort((a, b) => {
      const dateA = parseAdmissionDate(a.admissionDate);
      const dateB = parseAdmissionDate(b.admissionDate);
      // Nyeste først
      return dateB - dateA;
    });

    return new Response(JSON.stringify({ members: sortedMembers }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av data fra Firestore:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
