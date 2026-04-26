import { unstable_cache, revalidateTag } from "next/cache";
import { getSupabaseAdmin } from "@utils/supabaseAdmin";

// === Members ===

export const getCachedAllMembers = unstable_cache(
  async () => {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("members").select("*");
    if (error) throw new Error(error.message);
    return data || [];
  },
  ["all-members"],
  { tags: ["members"] }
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
  ["member-by-id"],
  { tags: ["members"] }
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
  ["site-content"],
  { tags: ["site-content"] }
);

// === Revalidation helpers ===

export function revalidateMembers() {
  revalidateTag("members");
}

export function revalidateSiteContent() {
  revalidateTag("site-content");
}
