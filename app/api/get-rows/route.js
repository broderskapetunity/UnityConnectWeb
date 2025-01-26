// SKAL IKKE BRUKE!!!, brukes kun en gang for opplastning av medlemmer fra regneark til

{/* 
import { google } from "googleapis";
import { db } from "@utils/database";
import { collection, addDoc } from "firebase/firestore";

export async function GET() {
  try {
    // Autentisering
    const auth = await google.auth.getClient({
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // Angi regneark-ID og område
    const spreadsheetId = process.env.SHEET_ID; // Pass på at denne er definert i .env
    const range = 'Medlemmer!A:AQ';

    // Hent data
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const rows = response.data.values || [];

    if (!rows || rows.length === 0) {
      console.log("Ingen data funnet i regnearket.");
      return new Response(JSON.stringify({ message: "Ingen data funnet." }), { status: 404 });
    }

    // Lagre hver rad i Firestore og logg, hopp over første rad
    for (const [index, row] of rows.entries()) {
      if (index === 0) continue; // Hopp over første rad (indeks 0)

      const userData = {
        row_number_sheet: index + 1, // Beholder korrekt radnummer
        firstName: row[0] ?? "", // Fornavn
        lastName: row[2] ?? "", // Etternavn
        birthDate: row[4] ?? "", // Fødselsdato
        admissionDate: row[6] ?? "", // Opptak
        status: row[8] ?? "", // Status
        address: row[10] ?? "",
        postalCode: row[12] ?? "",
        city: row[14] ?? "",
        number: row[16] ?? "",
        mail: row[18] ?? "", // Mail
        alternativeMail: row[20] ?? "",
        accountNumber: row[22] ?? "",
        study: row[24] ?? "",
        exchange: row[26] ?? "",
        graduation: row[28] ?? "",
        workplace: row[30] ?? "",
        position: row[32] ?? "",
        earlierPositions: row[34] ?? "",
        samfunnet: row[36] ?? "",
        x: row[38] ?? "",
        instagram: row[39] ?? "",
        facebook: row[40] ?? "",
        linkedIn: row[41] ?? "",
        properties: row[42] ?? "", // Egenskaper
      };

      console.log(`Row ${index + 1}:`, JSON.stringify(userData, null, 2));

      // Lagre dataen i Firestore
      try {
        await addDoc(collection(db, "members"), userData);
        console.log(`Rad ${index + 1} lagret i Firestore.`);
      } catch (firestoreError) {
        console.error(
          `Feil ved lagring av rad ${index + 1} til Firestore:`,
          firestoreError.message
        );
      }
    }

    return new Response(
      JSON.stringify({ message: "Alle rader er lagret i Firestore." }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Feil ved henting av data fra Google Sheets:', error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}

 */}