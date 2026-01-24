import { getAdminAuth } from "@utils/firebaseAdmin";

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

    console.log("Bruker verifisert:", uid);

    // Returner en suksessmelding uten å lagre data i Firestore
    return new Response(JSON.stringify({ message: "Verifisering vellykket" }), { status: 200 });
  } catch (error) {
    console.error("Feil ved registrering:", error.message, error.stack);
    return new Response(`Feil ved registrering: ${error.message}`, { status: 500 });
  }
}
