import Image from "next/image";
import Link from "next/link";
import { getCachedSiteContent } from "@lib/cache";
import InstagramEmbed from "@components/site/InstagramEmbed";

import { failUnlessBuilding } from "@lib/isr";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

export const metadata = {
  alternates: { canonical: "/" },
};

async function getFrontpageContent() {
  try {
    const data = await getCachedSiteContent("frontpage");
    if (data) return data;
  } catch (error) {
    failUnlessBuilding(error, "Feil ved henting av forsideinnhold:");
  }
  return { heroSubtitle: "Samhold · Akademia · Veldedighet" };
}

const Home = async () => {
  const content = await getFrontpageContent();
  const heroImage = content.heroImage || "";

  const pillars = [
    {
      title: "Samhold",
      body:
        "Vi stiller opp for hverandre – i studiehverdagen og lenge etter at vi har forlatt Ås.",
    },
    {
      title: "Akademia",
      body:
        "Vi motiverer hverandre faglig og deler kunnskap på tvers av studieretninger.",
    },
    {
      title: "Veldedighet",
      body:
        "Gjennom United Aid samler vi hvert år inn over 130 000 kroner til effektive veldedige formål.",
    },
  ];

  return (
    <>
      {/* === Toppbilde === */}
      <section className="relative flex min-h-[88svh] w-full items-end overflow-hidden bg-black text-white">
        {heroImage && (
          <Image
            src={heroImage}
            alt="Medlemmer av Broderskapet Unity samlet på et arrangement"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#04060e] via-black/40 to-black/30" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 sm:pb-24">
          <Image
            src="/assets/images/logo_white.png"
            alt=""
            aria-hidden="true"
            width={72}
            height={72}
            className="mb-6 h-16 w-16 sm:h-[72px] sm:w-[72px]"
            priority
          />
          <h1 className="font-serif-display text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl">
            Broderskapet Unity
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/80 sm:text-xl">
            Studentforening ved NMBU i Ås, stiftet i 2005.
            {content.heroSubtitle && (
              <span className="mt-1 block text-white/60">{content.heroSubtitle}</span>
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/soknad" className="gold-btn">
              Søk opptak
            </Link>
            <Link href="/om-oss" className="ghost-btn">
              Les historien vår
            </Link>
          </div>
        </div>
      </section>

      {/* === Det vi står for === */}
      <section className="w-full px-6 py-20 sm:py-28 text-white" aria-labelledby="pilarer">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2 id="pilarer" className="font-serif-display text-3xl sm:text-4xl">
              Samhold, akademia og veldedighet
            </h2>
            <p className="mt-4 text-white/70 leading-relaxed">
              Det er de tre tingene foreningen har vært bygget rundt siden 2005.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {pillars.map((p) => (
              <article key={p.title} className="border-t border-white/15 pt-6">
                <h3 className="font-serif-display text-2xl">{p.title}</h3>
                <p className="mt-3 text-white/70 leading-relaxed">{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* === Bli med === */}
      <section className="w-full px-6 pb-20 sm:pb-28 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          <Image
            src="/assets/images/backgroundimg_infovars.avif"
            alt="Medlemmer av Broderskapet Unity på et arrangement"
            width={800}
            height={600}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="h-auto w-full rounded-lg object-cover"
          />
          <div>
            <h2 className="font-serif-display text-3xl sm:text-4xl">Venner og nettverk for livet</h2>
            <p className="mt-4 text-white/70 leading-relaxed">
              Vi tar opp nye medlemmer hver høst. Før fristen har vi infovors,
              der du kan møte oss og spørre om det du lurer på.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/infovors" className="gold-btn">
                Om infovors
              </Link>
              <Link href="/medlemmer" className="ghost-btn">
                Møt medlemmene
              </Link>
            </div>
          </div>
        </div>
      </section>

      <InstagramEmbed />
    </>
  );
};

export default Home;
