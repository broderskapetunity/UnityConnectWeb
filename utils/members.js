import { db } from "@utils/database";
import { collection, getDocs } from "firebase/firestore";

function parseAdmissionNumeric(admissionDate) {
  if (!admissionDate || admissionDate.length < 5) return Infinity;
  const year = parseInt(admissionDate.slice(0, 4));
  const season = admissionDate.slice(4).toUpperCase();
  if (season === "V") return year;      // vår = tidligere i året
  if (season === "H") return year + 0.5; // høst = senere i året
  return Infinity;
}

async function fetchAllMembers() {
  const membersCollection = collection(db, "members");
  const snapshot = await getDocs(membersCollection);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function getActiveMembers() {
  const members = await fetchAllMembers();
  const filtered = members.filter(
    (m) => m.status && m.status.toLowerCase() === "medlem"
  );
  return filtered.sort((a, b) => parseAdmissionNumeric(a.admissionDate) - parseAdmissionNumeric(b.admissionDate));
}

export async function getAlumniMembers() {
  const members = await fetchAllMembers();
  const filtered = members.filter(
    (m) => m.status && m.status.toLowerCase() === "alumni"
  );
  return filtered.sort((a, b) => parseAdmissionNumeric(b.admissionDate) - parseAdmissionNumeric(a.admissionDate));
}

