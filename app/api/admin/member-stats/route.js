import { getAdminAuth } from "@utils/firebaseAdmin";
import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

export async function GET() {
  try {
    // Hent alle medlemmer fra Firestore
    const snapshot = await getDocs(collection(db, "members"));
    const members = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

    // Hent alle registrerte Firebase Auth-brukere
    const adminAuth = getAdminAuth();
    const registeredEmails = new Set();
    let nextPageToken;
    do {
      const listResult = await adminAuth.listUsers(1000, nextPageToken);
      for (const user of listResult.users) {
        if (user.email) {
          registeredEmails.add(user.email.toLowerCase());
        }
      }
      nextPageToken = listResult.pageToken;
    } while (nextPageToken);

    // Merk hver medlem med om de har en auth-konto
    const membersWithStatus = members.map((m) => {
      const email = (m.mail || "").toLowerCase();
      return {
        id: m.id,
        firstName: m.firstName,
        lastName: m.lastName,
        mail: m.mail,
        status: m.status,
        admissionDate: m.admissionDate,
        hasAuthAccount: registeredEmails.has(email),
        updatedAt: m.updatedAt || null,
        updatedBy: m.updatedBy || null,
      };
    });

    return new Response(JSON.stringify({ members: membersWithStatus }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Feil ved henting av medlemsstatistikk:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
