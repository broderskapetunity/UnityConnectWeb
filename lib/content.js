/**
 * Slår sammen standardtekst med det som er lagret fra adminpanelet.
 * Tomme felt («» eller null) faller tilbake til standardteksten – samme regel
 * som redigeringsverktøyet bruker, så det admin ser er det som vises.
 */
export function mergeContent(defaults, saved) {
  const out = { ...defaults };
  for (const [key, value] of Object.entries(saved || {})) {
    if (value === null || value === undefined) continue;
    if (typeof value === "string" && value.trim() === "" && key in defaults) continue;
    out[key] = value;
  }
  return out;
}

/** ISO-tidspunkt med norsk tidssone, f.eks. 2026-09-04T18:00:00+02:00. */
export function osloIso(year, monthIndex, day, hour = 0, minute = 0) {
  const pad = (n) => String(n).padStart(2, "0");
  const probe = new Date(Date.UTC(year, monthIndex, day, 12));
  const offsetName =
    new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Oslo", timeZoneName: "longOffset" })
      .formatToParts(probe)
      .find((p) => p.type === "timeZoneName")?.value || "GMT+01:00";
  const offset = offsetName.replace("GMT", "") || "+00:00";
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00${offset}`;
}
