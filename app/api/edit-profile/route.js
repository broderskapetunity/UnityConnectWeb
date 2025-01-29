import { db } from "@utils/database";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import sharp from "sharp"; // For bildebehandling

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      userId,
      firstName,
      lastName,
      birthDate,
      admissionDate,
      status,
      address,
      address_hide,
      postalCode,
      postalCode_hide,
      city,
      city_hide,
      number,
      number_hide,
      mail,
      mail_hide,
      alternativeMail,
      alternativeMail_hide,
      accountNumber,
      study,
      exchange,
      graduation,
      workplace,
      earlierWorkplace, // 🔥 Nytt felt lagt til
      position,
      earlierPositions,
      samfunnet,
      x,
      instagram,
      facebook,
      linkedIn,
      properties,
      profilePicture, // Base64-streng for profilbilde, hvis valgt
    } = body;

    if (!userId) {
      throw new Error("Bruker-ID mangler.");
    }

    // Hent brukerens dokument fra Firestore
    const userDocRef = doc(db, "members", userId);
    const userDocSnapshot = await getDoc(userDocRef);

    if (!userDocSnapshot.exists()) {
      throw new Error("Brukerdokument finnes ikke.");
    }

    const userDocData = userDocSnapshot.data();
    const rowNumber = userDocData.row_number_sheet;

    if (!rowNumber) {
      throw new Error("Ingen `row_number_sheet` funnet for brukeren.");
    }

    // Håndter bildebehandling hvis `profilePicture` er oppgitt
    let processedImageBase64 = null;
    if (profilePicture) {
      const imageBuffer = Buffer.from(
        profilePicture.replace(/^data:image\/\w+;base64,/, ""),
        "base64"
      );

      const processedImage = await sharp(imageBuffer)
        .resize(300, 300, {
          fit: "cover",
        })
        .toBuffer();

      processedImageBase64 = `data:image/jpeg;base64,${processedImage.toString("base64")}`;
    }

    // Konverter lister fra komma-separerte strenger hvis de eksisterer
    const parseList = (value) => {
      if (Array.isArray(value)) return value;
      if (typeof value === "string" && value.trim() !== "") {
        return value.split(",").map((item) => item.trim());
      }
      return [];
    };

    // 🔥 Oppdater Firestore med oppdaterte data
    const updatedData = {
      firstName,
      lastName,
      birthDate,
      admissionDate,
      status,
      address,
      address_hide,
      postalCode,
      postalCode_hide,
      city,
      city_hide,
      number,
      number_hide,
      mail,
      mail_hide,
      alternativeMail,
      alternativeMail_hide,
      accountNumber,
      study,
      exchange,
      graduation,
      workplace,
      earlierWorkplace: parseList(earlierWorkplace), // 🔥 Nytt felt håndteres som liste
      position: parseList(position),
      earlierPositions: parseList(earlierPositions),
      samfunnet,
      x,
      instagram,
      facebook,
      linkedIn,
      properties: parseList(properties),
    };

    if (processedImageBase64) {
      updatedData.profilePicture = processedImageBase64;
    }

    await updateDoc(userDocRef, updatedData);

    // Dropper Google Sheets-integrasjon for nå
    {/* 
    // Oppdater Google Sheets
    const auth = await google.auth.getClient({
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    const rowData = [
      firstName,
      lastName,
      birthDate,
      admissionDate,
      status,
      address,
      postalCode,
      city,
      number,
      mail,
      alternativeMail,
      accountNumber,
      study,
      exchange,
      graduation,
      workplace,
      earlierWorkplace.join(","), // 🔥 Lagt til for Sheets
      position.join(","),
      earlierPositions.join(","),
      samfunnet,
      x,
      instagram,
      facebook,
      linkedIn,
      properties.join(","),
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.SHEET_ID,
      range: `Medlemmer!A${rowNumber}:AQ${rowNumber}`,
      valueInputOption: "RAW",
      requestBody: {
        values: [rowData],
      },
    });
      */}

    return new Response(
      JSON.stringify({ message: "Profil oppdatert." }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved oppdatering:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
