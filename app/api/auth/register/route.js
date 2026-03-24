import { getAdminAuth, getAdminDb } from "@utils/firebaseAdmin";
import { revalidateMembers } from "@utils/cache";

export async function POST(req) {
  try {
    const { idToken, emailIndex } = await req.json();

    if (!idToken || emailIndex === undefined) {
      return new Response(
        JSON.stringify({ error: "ID-token eller e-postindeks mangler" }),
        { status: 400 }
      );
    }

    const decodedToken = await getAdminAuth().verifyIdToken(idToken);
    const email = decodedToken.email?.toLowerCase();

    // Sett registeredAt på medlemsdokumentet
    if (email) {
      try {
        const adminDb = getAdminDb();
        const snap = await adminDb
          .collection("members")
          .where("mail", "==", email)
          .get();
        if (!snap.empty) {
          const memberDoc = snap.docs[0];
          if (!memberDoc.data().registeredAt) {
            await memberDoc.ref.update({
              registeredAt: new Date().toISOString(),
            });
            revalidateMembers();
          }
        }
      } catch (err) {
        console.error("Kunne ikke sette registeredAt:", err);
      }
    }

    return new Response(
      JSON.stringify({ message: "Verifisering vellykket" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved registrering:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
