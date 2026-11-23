// Bestemmer hvilke medlemsfelt som får forlate serveren, avhengig av hvem som spør.
//
//   toPublicMember     – offentlige sider (/medlemmer, /alumni). Ingen kontaktinfo.
//   toCardMember       – kortene i medlemskatalogen i /connect.
//   toDirectoryMember  – full profil sett av et annet medlem. Skjulte felt fjernes.
//   (eier/admin)       – hele raden.

export function toList(value) {
  if (Array.isArray(value)) return value.filter((v) => typeof v === "string" && v.trim());
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((v) => v.trim()).filter(Boolean);
  }
  return [];
}

/** Godtar bare http(s)-lenker. «instagram.com/navn» blir til https://instagram.com/navn. */
export function safeUrl(value) {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(url)) return `https://${url}`;
  return "";
}

/**
 * URL til profilbildet, eller null. Versjonen (sist oppdatert) gjør at bildet
 * kan caches «for alltid» og likevel byttes når medlemmet laster opp nytt.
 */
export function photoUrl(m) {
  const has = m.hasPhoto ?? !!m.profilePicture;
  if (!has) return null;
  const version = Date.parse(m.updatedAt || "") || 0;
  return `/api/members/${m.id}/photo?v=${version.toString(36)}`;
}

const birthYear = (birthDate) => {
  if (!birthDate) return "";
  return String(birthDate).match(/\d{4}/)?.[0] || "";
};

export function toPublicMember(m) {
  return {
    id: m.id,
    firstName: m.firstName || "",
    lastName: m.lastName || "",
    photoUrl: photoUrl(m),
    boardRole: m.boardRole || "",
    status: m.status || "",
    study: m.study || "",
    hometown: m.hometown || "",
    admissionDate: m.admissionDate || "",
    graduation: m.graduation || "",
    birthYear: birthYear(m.birthDate),
    instagram: safeUrl(m.instagram),
    facebook: safeUrl(m.facebook),
    linkedIn: safeUrl(m.linkedIn),
  };
}

export function toCardMember(m) {
  return {
    id: m.id,
    firstName: m.firstName || "",
    lastName: m.lastName || "",
    photoUrl: photoUrl(m),
    boardRole: m.boardRole || "",
    status: m.status || "",
    study: m.study || "",
    admissionDate: m.admissionDate || "",
    properties: toList(m.properties),
  };
}

const HIDABLE = ["address", "postalCode", "city", "number", "mail", "alternativeMail"];
const NEVER_SHARED = ["accountNumber", "user_id", "isAdmin", "registeredAt", "created_at"];

export function toDirectoryMember(m) {
  const out = { ...m };
  for (const key of NEVER_SHARED) delete out[key];
  for (const key of HIDABLE) {
    if (out[`${key}_hide`]) out[key] = "";
  }
  for (const key of ["x", "instagram", "facebook", "linkedIn"]) out[key] = safeUrl(out[key]);
  return out;
}

/** Søker i feltene som faktisk er synlige for den som søker. */
export function matchesSearch(member, search) {
  if (!search) return true;
  return Object.entries(member).some(([key, value]) => {
    if (key === "profilePicture" || key === "id") return false;
    if (typeof value === "string") return value.toLowerCase().includes(search);
    if (Array.isArray(value)) {
      return value.some((item) => typeof item === "string" && item.toLowerCase().includes(search));
    }
    return false;
  });
}
