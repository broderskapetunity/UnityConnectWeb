import { getAdminDb } from "@utils/firebaseAdmin";

export async function GET(req) {
  try {
    const url = new URL(req.url, `http://${req.headers.get("host")}`);
    const id = url.searchParams.get("id");

    if (!id) {
      throw new Error("ID parameter er påkrevd.");
    }

    const adminDb = getAdminDb();
    const docSnap = await adminDb.collection("members").doc(id).get();

    if (!docSnap.exists) {
      throw new Error(`Ingen data funnet for ID: ${id}`);
    }

    const member = { id: docSnap.id, ...docSnap.data() };

    return new Response(JSON.stringify({ member }), { status: 200 });
  } catch (error) {
    console.error("Feil ved henting av profil:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
