import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";

// Alle kolonner unntatt profilbildet. Bildene er base64 og ville gjort listen
// for stor for datacachen (2 MB per oppføring) – de hentes via
// /api/members/[id]/photo i stedet.
const LIST_COLUMNS = [
  "id",
  "user_id",
  '"firstName"',
  '"lastName"',
  "mail",
  '"alternativeMail"',
  "number",
  "mail_hide",
  '"alternativeMail_hide"',
  "number_hide",
  "address",
  '"postalCode"',
  "city",
  "hometown",
  "address_hide",
  '"postalCode_hide"',
  "city_hide",
  '"birthDate"',
  '"admissionDate"',
  "status",
  "graduation",
  "study",
  "exchange",
  "workplace",
  '"earlierWorkplace"',
  "position",
  '"earlierPositions"',
  "properties",
  "samfunnet",
  '"accountNumber"',
  '"boardRole"',
  '"isAdmin"',
  "x",
  "instagram",
  "facebook",
  '"linkedIn"',
  '"registeredAt"',
  '"updatedAt"',
  '"updatedBy"',
  "created_at",
].join(", ");

// === Members ===

export const getCachedAllMembers = unstable_cache(
  async () => {
    const supabase = getSupabaseAdmin();
    const [{ data, error }, { data: withPhoto, error: photoError }] = await Promise.all([
      supabase.from("members").select(LIST_COLUMNS),
      supabase.from("members").select("id").not("profilePicture", "is", null).neq("profilePicture", ""),
    ]);
    if (error) throw new Error(error.message);
    if (photoError) throw new Error(photoError.message);
    const hasPhoto = new Set((withPhoto || []).map((r) => r.id));
    return (data || []).map((m) => ({ ...m, hasPhoto: hasPhoto.has(m.id) }));
  },
  ["all-members-v2"],
  { tags: ["members"], revalidate: 3600 }
);

export const getCachedMemberById = unstable_cache(
  async (id) => {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data || null;
  },
  ["member-by-id-v2"],
  { tags: ["members"], revalidate: 3600 }
);

// === Site Content ===

export const getCachedSiteContent = unstable_cache(
  async (page) => {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("site_content")
      .select("data")
      .eq("page", page)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data?.data || null;
  },
  ["site-content-v2"],
  { tags: ["site-content"], revalidate: 3600 }
);

// === Revalidation helpers ===
// Cachen fornyes uansett hver time (fanger opp endringer gjort rett i
// databasen). expire: 0 – endringer fra adminpanelet skal vises med en gang, ikke først
// etter neste besøk.

export function revalidateMembers() {
  revalidateTag("members", { expire: 0 });
}

export function revalidateSiteContent() {
  revalidateTag("site-content", { expire: 0 });
}
