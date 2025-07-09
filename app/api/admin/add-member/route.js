import { db } from "@utils/database";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";

export async function POST(req) {
  try {
    const { firstName, lastName, email } = await req.json();

    if (!firstName || !lastName || !email) {
      return new Response(
        JSON.stringify({ error: "Mangler felter" }),
        { status: 400 }
      );
    }

    const whitelistCollection = collection(db, "whitelist");
    const wlQuery = query(whitelistCollection, where("email", "==", email));
    const wlSnap = await getDocs(wlQuery);
    if (wlSnap.empty === false) {
      return new Response(
        JSON.stringify({ error: "E-post finnes allerede" }),
        { status: 400 }
      );
    }

    await addDoc(whitelistCollection, { email });

    const membersCollection = collection(db, "members");
    await addDoc(membersCollection, {
      firstName,
      lastName,
      mail: email,
      isAdmin: false,
    });

    return new Response(
      JSON.stringify({ message: "Medlem lagt til" }),
      { status: 201 }
    );
  } catch (error) {
    console.error("Feil ved opprettelse av medlem:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
