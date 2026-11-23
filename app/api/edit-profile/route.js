import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import { revalidateMembers } from "@lib/server/cache";
import { requireMember, json } from "@lib/server/auth";
import { safeUrl, toList } from "@lib/memberView";

// Felt medlemmet selv kan endre.
const SELF_TEXT_FIELDS = [
  "firstName",
  "lastName",
  "hometown",
  "birthDate",
  "address",
  "postalCode",
  "city",
  "number",
  "alternativeMail",
  "study",
  "exchange",
  "graduation",
  "samfunnet",
];
const SELF_BOOL_FIELDS = [
  "address_hide",
  "postalCode_hide",
  "city_hide",
  "number_hide",
  "mail_hide",
  "alternativeMail_hide",
];
const URL_FIELDS = ["x", "instagram", "facebook", "linkedIn"];
const LIST_FIELDS = ["workplace", "earlierWorkplace", "position", "earlierPositions", "properties"];

// Felt bare admin kan endre.
const BOARD_ROLES = ["", "President", "HR", "Økonomiansvarlig", "Arrangementansvarlig", "Markedsføringsansvarlig"];
const STATUSES = ["Medlem", "Alumni", "Ekskludert"];

const MAX_TEXT = 300;
const MAX_LIST_ITEMS = 40;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

const cleanText = (v) => String(v ?? "").trim().slice(0, MAX_TEXT);
const cleanList = (v) =>
  [...new Set(toList(v).map((item) => item.slice(0, 120)))].slice(0, MAX_LIST_ITEMS);

function revalidateMemberRelatedPaths(memberId) {
  revalidateMembers();
  revalidatePath("/medlemmer");
  revalidatePath("/alumni");
  revalidatePath("/connect");
  if (memberId) revalidatePath(`/connect/profile/${memberId}`);
}

async function processImage(dataUrl) {
  const base64 = dataUrl.replace(/^data:image\/[^;]+;base64,/, "");
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length > MAX_IMAGE_BYTES) throw new Error("Bildet er for stort.");
  const out = await sharp(buffer)
    .rotate()
    .resize(400, 400, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${out.toString("base64")}`;
}

export async function POST(request) {
  const { ctx, error } = await requireMember(request);
  if (error) return error;

  try {
    const body = await request.json();
    const userId = body.userId || ctx.member?.id;
    if (!userId) return json({ error: "Fant ingen medlemsprofil å oppdatere." }, 400);

    const isSelf = ctx.member?.id === userId;
    if (!isSelf && !ctx.isAdmin) {
      return json({ error: "Du kan bare endre din egen profil." }, 403);
    }

    const supabase = getSupabaseAdmin();
    const { data: existing, error: fetchError } = await supabase
      .from("members")
      .select('id, mail, user_id, "admissionDate", "isAdmin"')
      .eq("id", userId)
      .maybeSingle();

    if (fetchError) {
      console.error("Feil ved oppslag av medlem:", fetchError);
      return json({ error: "Kunne ikke hente medlem." }, 500);
    }
    if (!existing) return json({ error: "Medlem finnes ikke." }, 404);

    const update = {};
    for (const f of SELF_TEXT_FIELDS) if (body[f] !== undefined) update[f] = cleanText(body[f]);
    for (const f of SELF_BOOL_FIELDS) if (body[f] !== undefined) update[f] = body[f] === true;
    for (const f of URL_FIELDS) if (body[f] !== undefined) update[f] = safeUrl(body[f]);
    for (const f of LIST_FIELDS) if (body[f] !== undefined) update[f] = cleanList(body[f]);

    if (typeof body.profilePicture === "string" && body.profilePicture.startsWith("data:image")) {
      try {
        update.profilePicture = await processImage(body.profilePicture);
      } catch (imageError) {
        console.error("Feil ved bildebehandling:", imageError.message);
        return json({ error: "Kunne ikke lese bildet. Prøv et annet bilde (JPG eller PNG)." }, 400);
      }
    }

    // ---- Admin-felt ----
    let newMail = "";
    if (ctx.isAdmin) {
      if (body.status !== undefined) {
        if (!STATUSES.includes(body.status)) return json({ error: "Ugyldig status." }, 400);
        update.status = body.status;
      }
      if (body.boardRole !== undefined) {
        if (!BOARD_ROLES.includes(body.boardRole)) return json({ error: "Ugyldig styrerolle." }, 400);
        update.boardRole = body.boardRole;
      }
      if (body.admissionDate !== undefined) {
        const admission = String(body.admissionDate).trim().toUpperCase();
        if (admission && admission !== existing.admissionDate && !/^\d{4}[HV]$/.test(admission)) {
          return json({ error: "Opptak må skrives som ÅÅÅÅH eller ÅÅÅÅV, f.eks. 2025H." }, 400);
        }
        update.admissionDate = admission;
      }
      if (typeof body.isAdmin === "boolean" && body.isAdmin !== !!existing.isAdmin) {
        if (isSelf && body.isAdmin === false) {
          return json({ error: "Du kan ikke fjerne din egen admin-tilgang." }, 400);
        }
        update.isAdmin = body.isAdmin;
      }
      if (typeof body.newMail === "string") {
        const candidate = body.newMail.trim().toLowerCase();
        if (candidate && candidate !== (existing.mail || "").toLowerCase()) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
            return json({ error: "Ugyldig e-postadresse." }, 400);
          }
          newMail = candidate;
        }
      }
    }

    // ---- E-postbytte (kun admin) ----
    if (newMail) {
      const currentMail = (existing.mail || "").toLowerCase();
      const { data: clash } = await supabase.from("members").select("id").eq("mail", newMail).maybeSingle();
      if (clash && clash.id !== userId) {
        return json({ error: "E-postadressen er allerede i bruk av et annet medlem." }, 400);
      }
      if (existing.user_id) {
        const { error: authError } = await supabase.auth.admin.updateUserById(existing.user_id, {
          email: newMail,
          email_confirm: true,
        });
        if (authError) {
          console.error("Feil ved oppdatering av Auth-e-post:", authError);
          return json({ error: "Kunne ikke oppdatere e-post i innloggingssystemet." }, 500);
        }
      }
      await supabase.from("whitelist").delete().eq("email", currentMail);
      await supabase.from("whitelist").upsert({ email: newMail }, { onConflict: "email" });
      update.mail = newMail;
    }

    update.updatedBy = isSelf ? "self" : "admin";

    // Hver styrerolle kan bare ha én innehaver.
    if (update.boardRole) {
      await supabase
        .from("members")
        .update({ boardRole: "" })
        .eq("boardRole", update.boardRole)
        .neq("id", userId);
    }

    const { error: updateError } = await supabase.from("members").update(update).eq("id", userId);
    if (updateError) {
      console.error("Feil ved oppdatering av medlem:", updateError);
      return json({ error: "Kunne ikke lagre profilen. Prøv igjen." }, 500);
    }

    revalidateMemberRelatedPaths(userId);
    return json({ message: "Profil oppdatert." });
  } catch (err) {
    console.error("Feil ved oppdatering:", err);
    return json({ error: "Kunne ikke lagre profilen. Prøv igjen." }, 500);
  }
}
