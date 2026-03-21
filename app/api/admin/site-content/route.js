import { getAdminDb } from "@utils/firebaseAdmin";

// GET - Hent innhold for en bestemt side
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page");

    if (!page) {
      return new Response(
        JSON.stringify({ error: "Mangler 'page' parameter" }),
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const docRef = adminDb.collection("siteContent").doc(page);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return new Response(JSON.stringify({ data: null }), { status: 200 });
    }

    return new Response(JSON.stringify({ data: docSnap.data() }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved henting av sideinnhold:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}

// POST - Oppdater innhold for en bestemt side
export async function POST(request) {
  try {
    const body = await request.json();
    const { page, ...content } = body;

    if (!page) {
      return new Response(
        JSON.stringify({ error: "Mangler 'page' felt" }),
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const docRef = adminDb.collection("siteContent").doc(page);
    await docRef.set(
      { ...content, updatedAt: new Date().toISOString() },
      { merge: true }
    );

    return new Response(
      JSON.stringify({ message: "Innhold oppdatert" }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved oppdatering av sideinnhold:", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}
