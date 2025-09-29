import { db } from "@utils/database";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

async function removeFromWhitelist(email) {
  if (!email) {
    return;
  }

  const whitelistRef = collection(db, "whitelist");
  const trimmedEmail = email.trim();

  const snapshots = [];
  const exactMatchQuery = query(whitelistRef, where("email", "==", trimmedEmail));
  snapshots.push(await getDocs(exactMatchQuery));

  const loweredEmail = trimmedEmail.toLowerCase();
  if (loweredEmail !== trimmedEmail) {
    const loweredMatchQuery = query(whitelistRef, where("email", "==", loweredEmail));
    snapshots.push(await getDocs(loweredMatchQuery));
  }

  const deletions = snapshots.flatMap((snapshot) =>
    snapshot.docs.map((docSnap) => deleteDoc(doc(db, "whitelist", docSnap.id)))
  );

  if (deletions.length > 0) {
    await Promise.all(deletions);
  }
}

export async function DELETE(request) {
  try {
    let payload = {};
    try {
      payload = await request.json();
    } catch (parseError) {
      payload = {};
    }

    const { memberId, email } = payload;

    if (!memberId) {
      return new Response(
        JSON.stringify({ error: "Mangler medlems-ID." }),
        { status: 400 }
      );
    }

    const memberRef = doc(db, "members", memberId);
    const memberSnap = await getDoc(memberRef);

    if (!memberSnap.exists()) {
      if (email) {
        await removeFromWhitelist(email);
      }
      return new Response(
        JSON.stringify({ error: "Medlem ble ikke funnet." }),
        { status: 404 }
      );
    }

    const memberData = memberSnap.data();
    const memberEmail =
      (typeof memberData.mail === "string" && memberData.mail.trim()) ||
      (typeof memberData.email === "string" && memberData.email.trim()) ||
      "";

    await deleteDoc(memberRef);

    await removeFromWhitelist(email || memberEmail);

    return new Response(JSON.stringify({ message: "Medlem slettet." }), {
      status: 200,
    });
  } catch (error) {
    console.error("Feil ved sletting av medlem:", error.message);
    return new Response(
      JSON.stringify({ error: "Kunne ikke slette medlem." }),
      { status: 500 }
    );
  }
}
