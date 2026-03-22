import { getAdminAuth } from "@utils/firebaseAdmin";
import { db } from "@utils/database";
import { collection, query, where, getDocs, updateDoc } from "firebase/firestore";

export async function POST(req) {
  try {
    const { idToken, emailIndex } = await req.json();

    if (!idToken || emailIndex === undefined) {
      console.error("ID-token eller e-postindeks mangler:", { idToken, emailIndex });
      return new Response("ID-token eller e-postindeks mangler", { status: 400 });
    }

    // Verifiser ID-tokenet
    const decodedToken = await getAdminAuth().verifyIdToken(idToken);
    const uid = decodedToken.uid;
    const email = decodedToken.email?.toLowerCase();

    console.log("Bruker verifisert:", uid);

    // Sett registeredAt på medlemsdokumentet
    if (email) {
      try {
        const q = query(collection(db, "members"), where("mail", "==", email));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const memberDoc = snap.docs[0];
          if (!memberDoc.data().registeredAt) {
            await updateDoc(memberDoc.ref, {
              registeredAt: new Date().toISOString(),
            });
          }
        }
      } catch (err) {
        console.error("Kunne ikke sette registeredAt:", err);
      }
    }

    return new Response(JSON.stringify({ message: "Verifisering vellykket" }), { status: 200 });
  } catch (error) {
    console.error("Feil ved registrering:", error.message, error.stack);
    return new Response(`Feil ved registrering: ${error.message}`, { status: 500 });
  }
}
