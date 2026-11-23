import { getCachedAllMembers } from "@utils/cache";
import { byNewestAdmission } from "@utils/members";
import { requireMember, isExcluded, json } from "@utils/serverAuth";
import { toCardMember, toDirectoryMember, matchesSearch } from "@utils/memberView";

export async function GET(req) {
  const { ctx, error } = await requireMember(req);
  if (error) return error;

  try {
    const url = new URL(req.url);
    const search = (url.searchParams.get("search") || "").trim().toLowerCase();

    const all = await getCachedAllMembers();

    // Admin får hele radene (adminpanelet trenger e-post, admin-status osv.).
    if (ctx.isAdmin) {
      const members = all.filter((m) => matchesSearch(m, search)).sort(byNewestAdmission);
      return json({ members });
    }

    // Vanlige medlemmer søker bare i det de faktisk har lov til å se.
    const members = all
      .filter((m) => !isExcluded(m.status))
      .map(toDirectoryMember)
      .filter((m) => matchesSearch(m, search))
      .sort(byNewestAdmission)
      .map(toCardMember);

    return json({ members });
  } catch (err) {
    console.error("Feil ved henting av medlemmer:", err);
    return json({ error: "Kunne ikke hente medlemmene. Prøv igjen." }, 500);
  }
}
