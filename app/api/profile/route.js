import { getCachedMemberById } from "@lib/server/cache";
import { requireMember, isExcluded, json } from "@lib/server/auth";
import { toDirectoryMember } from "@lib/memberView";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req) {
  const { ctx, error } = await requireMember(req);
  if (error) return error;

  try {
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!UUID.test(id)) return json({ error: "Ugyldig medlems-ID." }, 400);

    const member = await getCachedMemberById(id);
    const isOwner = ctx.member?.id === id;

    if (!member || (!ctx.isAdmin && !isOwner && isExcluded(member.status))) {
      return json({ error: "Fant ikke medlemmet. Det kan ha blitt slettet." }, 404);
    }

    if (isOwner || ctx.isAdmin) {
      const { user_id, ...rest } = member;
      return json({ member: rest, isOwner });
    }

    return json({ member: toDirectoryMember(member), isOwner: false });
  } catch (err) {
    console.error("Feil ved henting av profil:", err);
    return json({ error: "Kunne ikke hente profilen. Prøv igjen." }, 500);
  }
}
