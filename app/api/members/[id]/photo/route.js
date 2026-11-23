import { getCachedMemberById } from "@lib/server/cache";
import { isExcluded } from "@lib/server/auth";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const notFound = () => new Response(null, { status: 404 });

/**
 * Profilbilde for et medlem. Bildene vises allerede offentlig på /medlemmer
 * og /alumni; her serveres de som egne filer i stedet for base64 inne i
 * HTML-en, slik at de kan lastes «lazy» og caches av nettleser og CDN.
 *
 * URL-en har ?v=<sist oppdatert>, så et nytt bilde får ny adresse.
 */
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!UUID.test(id)) return notFound();

  const member = await getCachedMemberById(id);
  const picture = member?.profilePicture;
  if (!member || isExcluded(member.status) || !picture) return notFound();

  if (/^https?:\/\//.test(picture)) {
    return Response.redirect(picture, 302);
  }

  const match = picture.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/is);
  if (!match) return notFound();

  return new Response(Buffer.from(match[2], "base64"), {
    headers: {
      "Content-Type": match[1],
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
