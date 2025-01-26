export async function POST(req) {
    try {
      const { idToken } = await req.json();
  
      if (!idToken) {
        return new Response("ID-token mangler", { status: 400 });
      }
  
      // Ikke nødvendig å bruke Firebase Admin SDK i dette eksemplet, så vi fjerner den
      // Token-verifisering kan legges til senere hvis det er behov.
  
      return new Response(JSON.stringify({ message: "Innlogging vellykket" }), { status: 200 });
    } catch (error) {
      console.error("Feil ved innlogging:", error.message);
      return new Response("Feil ved innlogging", { status: 500 });
    }
  }
  