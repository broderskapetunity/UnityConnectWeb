import { db } from "@utils/database";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";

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

    // Valider admissionDate-format hvis oppgitt
    if (admissionDate && !/^[0-9]{4}[HV]$/.test(admissionDate.trim())) {
      return new Response(
        JSON.stringify({ error: "Opptak må være på formatet ÅÅÅÅH eller ÅÅÅÅV" }),
        { status: 400 }
      );
    }

    // Sjekk om e-posten allerede finnes i whitelist
    const whitelistCollection = collection(db, "whitelist");
    const wlQuery = query(whitelistCollection, where("email", "==", normalizedEmail));
    const wlSnap = await getDocs(wlQuery);
    if (!wlSnap.empty) {
      return new Response(
        JSON.stringify({ error: "E-post finnes allerede i whitelist" }),
        { status: 400 }
      );
    }

    // Sjekk om det allerede finnes et medlem med denne e-posten
    const membersCollection = collection(db, "members");
    const memberQuery = query(membersCollection, where("mail", "==", normalizedEmail));
    const memberSnap = await getDocs(memberQuery);
    if (!memberSnap.empty) {
      return new Response(
        JSON.stringify({ error: "Et medlem med denne e-posten finnes allerede" }),
        { status: 400 }
      );
    }

    // Legg til i whitelist
    await addDoc(whitelistCollection, { email: normalizedEmail });

    // Opprett fullstendig medlemsdokument med alle felt
    await addDoc(membersCollection, {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      mail: normalizedEmail,
      status: "Medlem",
      admissionDate: admissionDate ? admissionDate.trim() : "",
      isAdmin: false,
      // Kontaktinfo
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
      // Studie og jobb
      study: "",
      exchange: "",
      graduation: "",
      workplace: [],
      earlierWorkplace: [],
      position: [],
      earlierPositions: [],
      properties: [],
      // Personlig
      hometown: "",
      birthDate: "",
      samfunnet: "",
      boardRole: "",
      // Sosiale medier
      instagram: "",
      facebook: "",
      linkedIn: "",
      x: "",
      // Profilbilde
      profilePicture: "",
      // Tidsstempel
      createdAt: new Date().toISOString(),
    });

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
