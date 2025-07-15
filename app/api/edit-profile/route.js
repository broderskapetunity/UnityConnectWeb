import { db } from "@utils/database";
import { doc, getDoc, updateDoc, query, where, getDocs, collection } from "firebase/firestore";
import sharp from "sharp";

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      userId,
      firstName,
      lastName,
      hometown,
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
      earlierWorkplace,
      position,
      earlierPositions,
      samfunnet,
      x,
      instagram,
      facebook,
      linkedIn,
      properties,
      boardRole,
      profilePicture,
      isAdmin,
    } = body;

    if (!userId) {
      throw new Error("Bruker-ID mangler.");
    }

    if (admissionDate && !/^[0-9]{4}[HV]$/.test(admissionDate.trim())) {
      return new Response(
        JSON.stringify({ error: "Opptak må være på formatet \u00C5\u00C5\u00C5\u00C5H eller \u00C5\u00C5\u00C5\u00C5V" }),
        { status: 400 }
      );
    }

    // Valider eventuelt brukerautentisering her

    const userDocRef = doc(db, "members", userId);
    const userDocSnapshot = await getDoc(userDocRef);

    if (!userDocSnapshot.exists()) {
      throw new Error("Brukerdokument finnes ikke.");
    }

    const userDocData = userDocSnapshot.data();
    const rowNumber = userDocData.row_number_sheet;
    if (!rowNumber) {
      console.warn(
        "Optional field `row_number_sheet` mangler, hopper over oppdatering av Google Sheets"
      );
    }

    // Bildebehandling med try/catch
    let processedImageBase64 = null;
    if (profilePicture) {
      try {
        const imageBuffer = Buffer.from(
          // Støtte flere mimetyper enn bare bokstaver (f.eks. svg+xml)
          profilePicture.replace(/^data:image\/[^;]+;base64,/, ""),
          "base64"
        );

        const processedImage = await sharp(imageBuffer)
          .resize(300, 300, { fit: "cover" })
          .jpeg()
          .toBuffer();

        processedImageBase64 = `data:image/jpeg;base64,${processedImage.toString("base64")}`;
      } catch (imageError) {
        console.error("Feil ved bildebehandling:", imageError.message);
        throw new Error("Feil ved bildebehandling.");
      }
    }

    // Funksjon for å konvertere kommaseparerte strenger til lister
    const parseList = (value) => {
      if (Array.isArray(value)) return value;
      if (typeof value === "string" && value.trim() !== "") {
        return value.split(",").map((item) => item.trim());
      }
      return [];
    };

    const updatedData = {
      firstName,
      lastName,
      hometown,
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
      workplace: parseList(workplace),
      earlierWorkplace: parseList(earlierWorkplace),
      position: parseList(position),
      earlierPositions: parseList(earlierPositions),
      samfunnet,
      x,
      instagram,
      facebook,
      linkedIn,
      properties: parseList(properties),
      boardRole,
      ...(typeof isAdmin === "boolean" && { isAdmin }),
    };

    if (processedImageBase64) {
      updatedData.profilePicture = processedImageBase64;
    }

    if (boardRole) {
      const roleQ = query(
        collection(db, "members"),
        where("boardRole", "==", boardRole)
      );
      const roleSnap = await getDocs(roleQ);
      for (const docu of roleSnap.docs) {
        if (docu.id !== userId) {
          await updateDoc(doc(db, "members", docu.id), { boardRole: "" });
        }
      }
    }

    await updateDoc(userDocRef, updatedData);

    return new Response(JSON.stringify({ message: "Profil oppdatert." }), { status: 200 });
  } catch (error) {
    console.error("Feil ved oppdatering:", error.message);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
