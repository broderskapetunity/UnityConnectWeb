import { getAdminDb } from "@utils/firebaseAdmin";

export async function GET() {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection("whitelist").get();

    const emails = snapshot.docs
      .map((doc) => (doc.data().email || "").trim().toLowerCase())
      .filter((email) => email.length > 0);

    if (!emails.length) {
      throw new Error("Ingen e-poster funnet i Firestore.");
    }

    return new Response(JSON.stringify({ emails }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av e-poster:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
