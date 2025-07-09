import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

export async function GET() {
    try {
        // Hent alle dokumenter fra "whitelist"-samlingen
        const whitelistCollection = collection(db, "whitelist");
        const querySnapshot = await getDocs(whitelistCollection);

        // Ekstraher e-postadressene fra dokumentene
        const emails = querySnapshot.docs.map(doc => doc.data().email);

        if (!emails.length) {
            throw new Error("Ingen e-poster funnet i Firestore.");
        }

        return new Response(JSON.stringify({ emails }), { status: 200 });
    } catch (error) {
        console.error("Feil ved henting av e-poster fra Firestore:", error.message);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
