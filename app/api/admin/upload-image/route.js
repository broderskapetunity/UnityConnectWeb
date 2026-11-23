import { requireAdmin } from "@lib/server/auth";
import { getSupabaseAdmin } from "@lib/server/supabaseAdmin";
import sharp from "sharp";

const BUCKET = "site-assets";

const PRESETS = {
  hero: { width: 2400, height: 1600, fit: "cover" },
  default: { width: 1600, height: 1600, fit: "inside" },
};

/**
 * Last opp et bilde til Supabase Storage.
 *
 * Body: { dataUrl, filename, preset?, previousPath? }
 *   - dataUrl       – data:image/...;base64,... fra klient
 *   - filename      – originalt filnavn (brukes til prefiks i lagret path)
 *   - preset        – 'hero' (max 2400x1600) eller 'default' (1600 max)
 *   - previousPath  – path til forrige bilde i samme bucket; slettes
 *                     etter vellykket opplasting for å unngå rotbloat
 *
 * Svar: { url, path }
 *   - url   – offentlig URL (langtids-cachet)
 *   - path  – path inn i bucketet (lagre denne i site_content for senere
 *             sletting når bildet byttes)
 */
export async function POST(request) {
  const { error: authError } = await requireAdmin(request);
  if (authError) return authError;

  try {
    const { dataUrl, filename, preset, previousPath } = await request.json();

    if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:image")) {
      return new Response(
        JSON.stringify({ error: "Ugyldig bildedata." }),
        { status: 400 }
      );
    }

    const profile = PRESETS[preset] || PRESETS.default;

    // Dekod base64 og prosesser med sharp
    const buffer = Buffer.from(
      dataUrl.replace(/^data:image\/[^;]+;base64,/, ""),
      "base64"
    );

    let processed;
    try {
      processed = await sharp(buffer)
        .rotate() // respekter EXIF-orientering
        .resize(profile.width, profile.height, {
          fit: profile.fit,
          withoutEnlargement: true,
        })
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
    } catch (err) {
      console.error("Bildeprosessering feilet:", err.message);
      return new Response(
        JSON.stringify({ error: "Kunne ikke behandle bildet." }),
        { status: 400 }
      );
    }

    // Generer unikt filnavn
    const safeBase = (filename || "image")
      .replace(/\.[^.]+$/, "") // fjern endelse
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    const path = `${Date.now()}-${safeBase || "image"}.jpg`;

    const supabase = getSupabaseAdmin();

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, processed, {
        contentType: "image/jpeg",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload feil:", uploadError);
      return new Response(
        JSON.stringify({ error: uploadError.message }),
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET).getPublicUrl(path);

    // Slett forrige bilde for å unngå at bucketet vokser i det uendelige
    // Bare filnavn vi selv har laget (ingen mapper eller «..»).
    if (
      typeof previousPath === "string" &&
      /^\d+-[A-Za-z0-9_-]+\.jpg$/.test(previousPath) &&
      previousPath !== path
    ) {
      try {
        await supabase.storage.from(BUCKET).remove([previousPath]);
      } catch (err) {
        // Ikke-blokkerende: vi har det nye bildet uansett
        console.warn("Kunne ikke slette forrige bilde:", err.message);
      }
    }

    return new Response(JSON.stringify({ url: publicUrl, path }), {
      status: 200,
    });
  } catch (err) {
    console.error("Upload-feil:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Uventet feil." }),
      { status: 500 }
    );
  }
}
