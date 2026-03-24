import { getAdminAuth, getAdminDb } from "@utils/firebaseAdmin";
import { revalidateMembers } from "@utils/cache";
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
      newMail,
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
      editedBySelf,
    } = body;

    if (!userId) {
      throw new Error("Bruker-ID mangler.");
    }

    if (admissionDate && !/^[0-9]{4}[HV]$/.test(admissionDate.trim())) {
      return new Response(
        JSON.stringify({ error: "Opptak må være på formatet ÅÅÅÅH eller ÅÅÅÅV" }),
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const memberRef = adminDb.collection("members").doc(userId);
    const memberSnap = await memberRef.get();

    if (!memberSnap.exists) {
      throw new Error("Brukerdokument finnes ikke.");
    }

    const userDocData = memberSnap.data();
    const currentMail = (userDocData.mail || "").trim().toLowerCase();

    // Håndter e-postendring
    const normalizedNewMail = newMail ? newMail.trim().toLowerCase() : "";
    const emailChanged = normalizedNewMail && normalizedNewMail !== currentMail;

    if (emailChanged) {
      // Sjekk at ny e-post ikke allerede er i bruk
      const existingSnap = await adminDb
        .collection("members")
        .where("mail", "==", normalizedNewMail)
        .get();
      const otherMember = existingSnap.docs.find((d) => d.id !== userId);
      if (otherMember) {
        return new Response(
          JSON.stringify({ error: "E-postadressen er allerede i bruk av et annet medlem." }),
          { status: 400 }
        );
      }

      // Oppdater Firebase Auth e-post
      try {
        const adminAuth = getAdminAuth();
        const authUser = await adminAuth.getUserByEmail(currentMail);
        await adminAuth.updateUser(authUser.uid, { email: normalizedNewMail });
      } catch (authError) {
        if (authError?.code !== "auth/user-not-found") {
          console.error("Feil ved oppdatering av Firebase Auth e-post:", authError);
          return new Response(
            JSON.stringify({ error: "Kunne ikke oppdatere e-post i autentiseringssystemet." }),
            { status: 500 }
          );
        }
      }

      // Oppdater whitelist: fjern gammel, legg til ny
      for (const emailToRemove of [currentMail, currentMail.toLowerCase()]) {
        const wlSnap = await adminDb
          .collection("whitelist")
          .where("email", "==", emailToRemove)
          .get();
        for (const wlDoc of wlSnap.docs) {
          await wlDoc.ref.delete();
        }
      }
      await adminDb.collection("whitelist").add({ email: normalizedNewMail });
    }

    // Bildebehandling
    let processedImageBase64 = null;
    if (profilePicture) {
      try {
        const imageBuffer = Buffer.from(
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
      mail: emailChanged ? normalizedNewMail : mail,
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
      const roleSnap = await adminDb
        .collection("members")
        .where("boardRole", "==", boardRole)
        .get();
      for (const docu of roleSnap.docs) {
        if (docu.id !== userId) {
          await docu.ref.update({ boardRole: "" });
        }
      }
    }

    updatedData.updatedAt = new Date().toISOString();
    updatedData.updatedBy = editedBySelf ? "self" : "admin";

    await memberRef.update(updatedData);
    revalidateMembers();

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
