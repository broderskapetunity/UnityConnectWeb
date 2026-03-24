import Image from "next/image";
import { getCachedSiteContent } from "@utils/cache";
import InstagramEmbed from "@components/InstagramEmbed";

export const dynamic = "force-dynamic";

async function getFrontpageContent() {
  try {
    const data = await getCachedSiteContent("frontpage");
    if (data) return data;
  } catch (error) {
    console.error("Feil ved henting av forsideinnhold:", error);
  }
  return { heroSubtitle: "Samhold \u2022 Akademia \u2022 Veldedighet" };
}

const Home = async () => {
  const content = await getFrontpageContent();

  return (
    <>
      <section className="relative mt-28 flex h-[70vh] w-full overflow-hidden bg-black text-white">
        <Image
          src="/assets/images/backgroundimg_frontpage.avif"
          alt="Broderskapet Unity-medlemmer samlet på fellesarrangement"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10">
          <Image
            src="/assets/images/SAV.avif"
            alt="Broderskapet Unity – Samhold, Akademia, Veldedighet"
            width={280}
            height={280}
            className="object-contain"
            priority
          />
          <h1 className="sr-only">Broderskapet Unity – Studentforening ved NMBU</h1>
          {content.heroSubtitle && (
            <p className="text-white/90 text-lg md:text-xl tracking-widest font-light mt-2">
              {content.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      <section className="w-full bg-black py-16 px-6 text-white" aria-label="Våre grunnpilarer">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          <article>
            <h2 className="text-xl font-semibold mb-3">Samhold</h2>
            <p className="text-gray-300 leading-relaxed">
              Gjennom sterke bånd og gjensidig støtte bygger vi et fellesskap som
              varer livet ut.
            </p>
          </article>
          <article>
            <h2 className="text-xl font-semibold mb-3">Akademia</h2>
            <p className="text-gray-300 leading-relaxed">
              Vi motiverer hverandre til faglig utvikling og deler kunnskap på
              tvers av studieretninger.
            </p>
          </article>
          <article>
            <h2 className="text-xl font-semibold mb-3">Veldedighet</h2>
            <p className="text-gray-300 leading-relaxed">
              Gjennom United Aid og andre tiltak gir vi tilbake til samfunnet og
              gjør en forskjell.
            </p>
          </article>
        </div>
      </section>

      <InstagramEmbed />
    </>
  );
};

export default Home;
