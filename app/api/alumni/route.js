import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

// Helper to convert admission strings like "2020H" or "2021V" to Date objects
// Within the same year "V" (vår/spring) should be considered **newer** than "H"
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

export async function GET() {
  try {
    const membersCollection = collection(db, "members");
    const snapshot = await getDocs(membersCollection);
    const members = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    const filteredMembers = members.filter(
      (member) => member.status && member.status.toLowerCase() === "alumni"
    );

    // Funksjon for å tolke innmeldingsdato som tallverdi
    function parseAdmissionDate(admissionDate) {
      if (!admissionDate || admissionDate.length < 5) return Infinity; // plasser ugyldige datoer sist

      const year = parseInt(admissionDate.slice(0, 4));
      const season = admissionDate.slice(4).toUpperCase();

      if (season === "V") return year;       // vår = tidligere i året
      if (season === "H") return year + 0.5; // høst = senere i året

      return Infinity; // ukjent sesong
    }

    // Sorter alumnimedlemmene i motsatt rekkefølge av aktive medlemmer
    const sortedMembers = filteredMembers.sort((a, b) => {
      const dateA = parseAdmissionDate(a.admissionDate);
      const dateB = parseAdmissionDate(b.admissionDate);
      return dateB - dateA; // nyeste først
    });

    return new Response(JSON.stringify({ members: sortedMembers }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}

