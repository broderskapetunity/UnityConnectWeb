import { db } from "@utils/database";
import { doc, getDoc } from "firebase/firestore";

export async function GET(req) {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const id = url.searchParams.get("id");

    if (!id) {
      throw new Error("ID parameter er påkrevd.");
    }

    const docRef = doc(db, "members", id); // Hent dokument med spesifikk ID
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error(`Ingen data funnet for ID: ${id}`);
    }

    const member = { id: docSnap.id, ...docSnap.data() };

    return new Response(JSON.stringify({ member }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av data fra Firestore:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
