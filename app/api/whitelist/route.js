import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

export async function GET() {
    try {
        const whitelistCollection = collection(db, "whitelist");
        const querySnapshot = await getDocs(whitelistCollection);

        // Normaliser e-poster til lowercase for konsistent matching
        const emails = querySnapshot.docs
            .map(doc => (doc.data().email || "").trim().toLowerCase())
            .filter(email => email.length > 0);

        if (!emails.length) {
            throw new Error("Ingen e-poster funnet i Firestore.");
        }

        return new Response(JSON.stringify({ emails }), { status: 200 });
    } catch (error) {
        console.error("Feil ved henting av e-poster fra Firestore:", error.message);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
