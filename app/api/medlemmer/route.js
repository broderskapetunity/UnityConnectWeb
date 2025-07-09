import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

export async function GET() {
  try {
    const membersCollection = collection(db, "members");
    const snapshot = await getDocs(membersCollection);
    const members = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    const filteredMembers = members.filter(
      (member) => member.status && member.status.toLowerCase() === "medlem"
    );

    return new Response(JSON.stringify({ members: filteredMembers }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av medlemmer:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
