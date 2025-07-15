import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

// Helper to convert admission strings like "2020H" or "2021V" to Date objects
function parseAdmissionDate(str) {
  if (typeof str !== "string") return new Date(0);
  const match = str.trim().match(/^(\d{4})([HV])$/i);
  if (!match) return new Date(0);
  const year = parseInt(match[1], 10);
  // V for vår (spring) -> month 0 (January), H for høst (autumn) -> month 6 (July)
  const semester = match[2].toUpperCase() === "V" ? 0 : 6;
  return new Date(year, semester, 1);
}

export async function GET() {
  try {
    const membersCollection = collection(db, "members");
    const snapshot = await getDocs(membersCollection);
    const members = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    const filteredMembers = members.filter(
      (member) => member.status && member.status.toLowerCase() === "medlem"
    );

    // Sort members by admission date, oldest first
    const sortedMembers = filteredMembers.sort((a, b) => {
      const dateA = parseAdmissionDate(a.admissionDate);
      const dateB = parseAdmissionDate(b.admissionDate);
      return dateA - dateB;
    });

    return new Response(JSON.stringify({ members: sortedMembers }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
