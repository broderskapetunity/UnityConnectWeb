import { unstable_cache, revalidateTag } from "next/cache";
import { getAdminDb } from "@utils/firebaseAdmin";

// === Members ===

export const getCachedAllMembers = unstable_cache(
  async () => {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection("members").get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  },
  ["all-members"],
  { tags: ["members"] }
);

export const getCachedMemberById = unstable_cache(
  async (id) => {
    const adminDb = getAdminDb();
    const docSnap = await adminDb.collection("members").doc(id).get();
    if (!docSnap.exists) return null;
    return { id: docSnap.id, ...docSnap.data() };
  },
  ["member-by-id"],
  { tags: ["members"] }
);

// === Site Content ===

export const getCachedSiteContent = unstable_cache(
  async (page) => {
    const adminDb = getAdminDb();
    const docSnap = await adminDb.collection("siteContent").doc(page).get();
    if (!docSnap.exists) return null;
    return docSnap.data();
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
