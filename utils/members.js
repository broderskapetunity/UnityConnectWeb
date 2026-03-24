import { getCachedAllMembers } from "@utils/cache";

function parseAdmissionNumeric(admissionDate) {
  if (!admissionDate || admissionDate.length < 5) return Infinity;
  const year = parseInt(admissionDate.slice(0, 4));
  const season = admissionDate.slice(4).toUpperCase();
  if (season === "V") return year;
  if (season === "H") return year + 0.5;
  return Infinity;
}

export async function getActiveMembers() {
  const members = await getCachedAllMembers();
  return members
    .filter((m) => m.status && m.status.toLowerCase() === "medlem")
    .sort((a, b) => parseAdmissionNumeric(a.admissionDate) - parseAdmissionNumeric(b.admissionDate));
}

export async function getAlumniMembers() {
  const members = await getCachedAllMembers();
  return members
    .filter((m) => m.status && m.status.toLowerCase() === "alumni")
    .sort((a, b) => parseAdmissionNumeric(b.admissionDate) - parseAdmissionNumeric(a.admissionDate));
}
