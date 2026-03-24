import { getAdminDb } from "@utils/firebaseAdmin";

function parseAdmissionNumeric(admissionDate) {
  if (!admissionDate || admissionDate.length < 5) return Infinity;
  const year = parseInt(admissionDate.slice(0, 4));
  const season = admissionDate.slice(4).toUpperCase();
  if (season === "V") return year;
  if (season === "H") return year + 0.5;
  return Infinity;
}

async function fetchAllMembers() {
  const adminDb = getAdminDb();
  const snapshot = await adminDb.collection("members").get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function getActiveMembers() {
  const members = await fetchAllMembers();
  const filtered = members.filter(
    (m) => m.status && m.status.toLowerCase() === "medlem"
  );
  return filtered.sort(
    (a, b) =>
      parseAdmissionNumeric(a.admissionDate) -
      parseAdmissionNumeric(b.admissionDate)
  );
}

export async function getAlumniMembers() {
  const members = await fetchAllMembers();
  const filtered = members.filter(
    (m) => m.status && m.status.toLowerCase() === "alumni"
  );
  return filtered.sort(
    (a, b) =>
      parseAdmissionNumeric(b.admissionDate) -
      parseAdmissionNumeric(a.admissionDate)
  );
}
