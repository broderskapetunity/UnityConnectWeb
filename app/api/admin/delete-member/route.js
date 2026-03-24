import { getAdminAuth, getAdminDb } from "@utils/firebaseAdmin";
import { revalidateMembers } from "@utils/cache";

async function removeFromWhitelist(adminDb, email) {
  if (!email) return;

  const trimmedEmail = email.trim();
  const loweredEmail = trimmedEmail.toLowerCase();

  const emails = [trimmedEmail];
  if (loweredEmail !== trimmedEmail) emails.push(loweredEmail);

  for (const e of emails) {
    const snap = await adminDb
      .collection("whitelist")
      .where("email", "==", e)
      .get();
    for (const doc of snap.docs) {
      await doc.ref.delete();
    }
  }
}

async function deleteAuthUser({ uid, email }) {
  if (!uid && !email) return;

  const adminAuth = getAdminAuth();
  try {
    if (uid) {
      await adminAuth.deleteUser(uid);
      return;
    }
    const userRecord = await adminAuth.getUserByEmail(email);
    await adminAuth.deleteUser(userRecord.uid);
  } catch (error) {
    if (error?.code === "auth/user-not-found") return;
    throw error;
  }
}

export async function DELETE(request) {
  try {
    let payload = {};
    try {
      payload = await request.json();
    } catch {
      payload = {};
    }

    const { memberId, email } = payload;

    if (!memberId) {
      return new Response(
        JSON.stringify({ error: "Mangler medlems-ID." }),
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const memberRef = adminDb.collection("members").doc(memberId);
    const memberSnap = await memberRef.get();

    if (!memberSnap.exists) {
      if (email) await removeFromWhitelist(adminDb, email);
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
    const memberUid =
      (typeof memberData.uid === "string" && memberData.uid.trim()) ||
      (typeof memberData.authUid === "string" && memberData.authUid.trim()) ||
      "";

    await deleteAuthUser({ uid: memberUid, email: email || memberEmail });
    await memberRef.delete();
    await removeFromWhitelist(adminDb, email || memberEmail);
    revalidateMembers();

    return new Response(
      JSON.stringify({ message: "Medlem slettet." }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved sletting av medlem:", error.message);
    return new Response(
      JSON.stringify({ error: "Kunne ikke slette medlem." }),
      { status: 500 }
    );
  }
}
