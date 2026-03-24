import { getAdminDb } from "@utils/firebaseAdmin";
import { revalidateMembers } from "@utils/cache";

export async function POST(req) {
  try {
    const { firstName, lastName, email, admissionDate } = await req.json();

    if (!firstName || !lastName || !email) {
      return new Response(
        JSON.stringify({ error: "Mangler felter" }),
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (admissionDate && !/^[0-9]{4}[HV]$/.test(admissionDate.trim())) {
      return new Response(
        JSON.stringify({ error: "Opptak må være på formatet ÅÅÅÅH eller ÅÅÅÅV" }),
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();

    // Sjekk om e-posten allerede finnes i whitelist
    const wlSnap = await adminDb
      .collection("whitelist")
      .where("email", "==", normalizedEmail)
      .get();
    if (!wlSnap.empty) {
      return new Response(
        JSON.stringify({ error: "E-post finnes allerede i whitelist" }),
        { status: 400 }
      );
    }

    // Sjekk om det allerede finnes et medlem med denne e-posten
    const memberSnap = await adminDb
      .collection("members")
      .where("mail", "==", normalizedEmail)
      .get();
    if (!memberSnap.empty) {
      return new Response(
        JSON.stringify({ error: "Et medlem med denne e-posten finnes allerede" }),
        { status: 400 }
      );
    }

    // Legg til i whitelist
    await adminDb.collection("whitelist").add({ email: normalizedEmail });

    // Opprett medlemsdokument
    await adminDb.collection("members").add({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      mail: normalizedEmail,
      status: "Medlem",
      admissionDate: admissionDate ? admissionDate.trim() : "",
      isAdmin: false,
      address: "",
      address_hide: false,
      postalCode: "",
      postalCode_hide: false,
      city: "",
      city_hide: false,
      number: "",
      number_hide: false,
      mail_hide: false,
      alternativeMail: "",
      alternativeMail_hide: false,
      accountNumber: "",
      study: "",
      exchange: "",
      graduation: "",
      workplace: [],
      earlierWorkplace: [],
      position: [],
      earlierPositions: [],
      properties: [],
      hometown: "",
      birthDate: "",
      samfunnet: "",
      boardRole: "",
      instagram: "",
      facebook: "",
      linkedIn: "",
      x: "",
      profilePicture: "",
      createdAt: new Date().toISOString(),
    });

    revalidateMembers();

    return new Response(
      JSON.stringify({ message: "Medlem lagt til" }),
      { status: 201 }
    );
  } catch (error) {
    console.error("Feil ved opprettelse av medlem:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
