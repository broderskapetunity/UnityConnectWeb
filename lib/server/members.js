import { getCachedAllMembers } from "@lib/server/cache";
import { toPublicMember } from "@lib/memberView";

/** «2021V» → 2021, «2021H» → 2021.5. Ukjent format havner sist. */
export function admissionValue(admissionDate) {
  const match = String(admissionDate || "").trim().match(/^(\d{4})([HV])$/i);
  if (!match) return Infinity;
  const year = parseInt(match[1], 10);
  return match[2].toUpperCase() === "H" ? year + 0.5 : year;
}

/** Nyeste kull først; medlemmer uten gyldig opptak havner sist. */
export function byNewestAdmission(a, b) {
  const av = admissionValue(a.admissionDate);
  const bv = admissionValue(b.admissionDate);
  if (av === bv) return 0;
  if (av === Infinity) return 1;
  if (bv === Infinity) return -1;
  return bv - av;
}

const hasStatus = (status) => (m) => (m.status || "").toLowerCase() === status;

export async function getActiveMembers() {
  const members = await getCachedAllMembers();
  return members
    .filter(hasStatus("medlem"))
    .sort((a, b) => admissionValue(a.admissionDate) - admissionValue(b.admissionDate))
    .map(toPublicMember);
}

export async function getAlumniMembers() {
  const members = await getCachedAllMembers();
  return members
    .filter(hasStatus("alumni"))
    .sort(byNewestAdmission)
    .map(toPublicMember);
}
