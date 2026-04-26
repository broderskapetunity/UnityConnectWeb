import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@utils/supabaseAdmin";
import { revalidateMembers } from "@utils/cache";
import sharp from "sharp";

function revalidateMemberRelatedPaths(memberId) {
  revalidateMembers();
  revalidatePath("/medlemmer");
  revalidatePath("/alumni");
  revalidatePath("/connect");
  if (memberId) revalidatePath(`/connect/profile/${memberId}`);
}

const PROFILE_FIELDS = [
  "firstName",
  "lastName",
  "hometown",
  "birthDate",
  "admissionDate",
  "status",
  "address",
  "address_hide",
  "postalCode",
  "postalCode_hide",
  "city",
  "city_hide",
  "number",
  "number_hide",
  "mail",
  "mail_hide",
  "alternativeMail",
  "alternativeMail_hide",
  "accountNumber",
  "study",
  "exchange",
  "graduation",
  "samfunnet",
  "x",
  "instagram",
  "facebook",
  "linkedIn",
  "boardRole",
];

const ARRAY_FIELDS = [
  "workplace",
  "earlierWorkplace",
  "position",
  "earlierPositions",
  "properties",
];

const parseList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, newMail, profilePicture, editedBySelf, isAdmin } = body;

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "Bruker-ID mangler." }),
        { status: 400 }
      );
    }

    if (
      body.admissionDate &&
      !/^[0-9]{4}[HV]$/.test(String(body.admissionDate).trim())
    ) {
      return new Response(
        JSON.stringify({ error: "Opptak må være på formatet ÅÅÅÅH eller ÅÅÅÅV" }),
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from("members")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (fetchError) {
      console.error("Feil ved oppslag av medlem:", fetchError);
      return new Response(
        JSON.stringify({ error: "Kunne ikke hente medlem." }),
        { status: 500 }
      );
    }
    if (!existing) {
      return new Response(
        JSON.stringify({ error: "Medlem finnes ikke." }),
        { status: 404 }
      );
    }

    const currentMail = (existing.mail || "").trim().toLowerCase();
    const normalizedNewMail = newMail ? newMail.trim().toLowerCase() : "";
    const emailChanged =
      normalizedNewMail && normalizedNewMail !== currentMail;

    // Håndter e-post-endring (admin-flyt)
    if (emailChanged) {
      // Sjekk at ny e-post ikke allerede er brukt
      const { data: clash } = await supabase
        .from("members")
        .select("id")
        .eq("mail", normalizedNewMail)
        .maybeSingle();
      if (clash && clash.id !== userId) {
        return new Response(
          JSON.stringify({
            error: "E-postadressen er allerede i bruk av et annet medlem.",
          }),
          { status: 400 }
        );
      }

      // Oppdater e-post i Supabase Auth (hvis brukeren har en konto)
      if (existing.user_id) {
        const { error: authError } = await supabase.auth.admin.updateUserById(
          existing.user_id,
          { email: normalizedNewMail }
        );
        if (authError) {
          console.error("Feil ved oppdatering av Auth-e-post:", authError);
          return new Response(
            JSON.stringify({
              error: "Kunne ikke oppdatere e-post i autentiseringssystemet.",
            }),
            { status: 500 }
          );
        }
      }

      // Oppdater whitelist
      await supabase
        .from("whitelist")
        .delete()
        .eq("email", currentMail);
      await supabase
        .from("whitelist")
        .upsert({ email: normalizedNewMail }, { onConflict: "email" });
    }

    // Bildebehandling
    let processedImageBase64 = null;
    if (profilePicture && profilePicture.startsWith("data:image")) {
      try {
        const imageBuffer = Buffer.from(
          profilePicture.replace(/^data:image\/[^;]+;base64,/, ""),
          "base64"
        );
        const processedImage = await sharp(imageBuffer)
          .resize(300, 300, { fit: "cover" })
          .jpeg()
          .toBuffer();
        processedImageBase64 = `data:image/jpeg;base64,${processedImage.toString("base64")}`;
      } catch (imageError) {
        console.error("Feil ved bildebehandling:", imageError.message);
        return new Response(
          JSON.stringify({ error: "Feil ved bildebehandling." }),
          { status: 400 }
        );
      }
    }

    // Bygg update-objekt
    const update = {};
    for (const field of PROFILE_FIELDS) {
      if (body[field] !== undefined) {
        update[field] = body[field];
      }
    }
    for (const field of ARRAY_FIELDS) {
      if (body[field] !== undefined) {
        update[field] = parseList(body[field]);
      }
    }

    if (emailChanged) update.mail = normalizedNewMail;
    if (processedImageBase64) update.profilePicture = processedImageBase64;
    if (typeof isAdmin === "boolean") update.isAdmin = isAdmin;

    update.updatedBy = editedBySelf ? "self" : "admin";

    // Hvis ny boardRole settes, fjern den fra alle andre medlemmer
    if (update.boardRole) {
      await supabase
        .from("members")
        .update({ boardRole: "" })
        .eq("boardRole", update.boardRole)
        .neq("id", userId);
    }

    const { error: updateError } = await supabase
      .from("members")
      .update(update)
      .eq("id", userId);

    if (updateError) {
      console.error("Feil ved oppdatering av medlem:", updateError);
      return new Response(
        JSON.stringify({ error: updateError.message }),
        { status: 500 }
      );
    }

    revalidateMemberRelatedPaths(userId);

    return new Response(
      JSON.stringify({ message: "Profil oppdatert." }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Feil ved oppdatering:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}
