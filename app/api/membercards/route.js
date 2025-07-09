import { db } from "@utils/database";
import { getDocs, collection } from "firebase/firestore";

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

    // Sorter medlemmer etter opptaksdato
    const sortedMembers = filteredMembers.sort((a, b) => {
      const dateA = new Date(a.admissionDate);
      const dateB = new Date(b.admissionDate);
      return dateA - dateB;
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
