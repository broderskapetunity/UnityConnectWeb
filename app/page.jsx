import Image from "next/image";
import Link from "next/link";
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
  return { heroSubtitle: "Samhold • Akademia • Veldedighet" };
}

const Home = async () => {
  const content = await getFrontpageContent();

  const pillars = [
    {
      title: "Samhold",
      body:
        "Gjennom sterke bånd og gjensidig støtte bygger vi et fellesskap som varer livet ut.",
    },
    {
      title: "Akademia",
      body:
        "Vi motiverer hverandre til faglig utvikling og deler kunnskap på tvers av studieretninger.",
    },
    {
      title: "Veldedighet",
      body:
        "Gjennom United Aid og andre tiltak gir vi tilbake til samfunnet og gjør en forskjell.",
    },
  ];

  return (
    <>
      {/* === Hero === */}
      <section className="relative mt-0 flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-black text-white">
        <Image
          src="/assets/images/backgroundimg_frontpage.avif"
          alt="Broderskapet Unity-medlemmer samlet på fellesarrangement"
          fill
          className="object-cover animate-zoom-in"
          priority
        />
        {/* Cinematic gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_550px_at_50%_35%,rgba(74,125,198,0.28),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(0,0,0,0.55),transparent_45%,rgba(0,0,0,0.55))]" />

        <div className="relative z-10 flex flex-col items-center justify-center gap-6 px-6 text-center">
          <span className="eyebrow animate-fade-up">Studentforening · NMBU · Est. 2005</span>

          <Image
            src="/assets/images/SAV.avif"
            alt="Broderskapet Unity – Samhold, Akademia, Veldedighet"
            width={320}
            height={320}
            className="object-contain drop-shadow-[0_20px_40px_rgba(74,125,198,0.35)] animate-fade-up delay-1 w-[220px] sm:w-[280px] md:w-[320px] h-auto"
            priority
          />

          <h1 className="sr-only">Broderskapet Unity – Studentforening ved NMBU</h1>

          <p className="italic-serif text-3xl sm:text-4xl md:text-5xl leading-tight max-w-3xl animate-fade-up delay-2">
            Et <span className="gold-text not-italic font-medium">broderskap</span> som varer livet ut.
          </p>

          {content.heroSubtitle && (
            <p className="text-white/80 text-sm sm:text-base md:text-lg tracking-[0.4em] uppercase mt-2 animate-fade-up delay-3">
              {content.heroSubtitle}
            </p>
          )}

          <div className="mt-6 flex flex-col sm:flex-row items-center gap-4 animate-fade-up delay-4">
            <Link href="/om-oss" className="gold-btn">
              Vår historie
            </Link>
            <Link href="/soknad" className="ghost-btn">
              Søk opptak
            </Link>
          </div>
        </div>

        {/* Subtle scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50 text-xs tracking-[0.35em] uppercase animate-fade-in delay-4">
          <span>Bla ned</span>
          <span className="block h-10 w-px bg-gradient-to-b from-white/60 to-transparent" />
        </div>
      </section>

      {/* === Pillars === */}
      <section
        className="relative w-full py-28 px-6 text-white overflow-hidden"
        aria-label="Våre grunnpilarer"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="eyebrow">Våre grunnpilarer</span>
            <span className="divider-gold" />
            <h2 className="italic-serif text-4xl sm:text-5xl md:text-6xl leading-tight">
              Tre verdier. <span className="gold-text">Ett broderskap.</span>
            </h2>
            <p className="mt-5 text-white/65 max-w-2xl mx-auto leading-relaxed">
              Siden 2005 har vi bygget en forening tuftet på tre likeverdige
              grunnpilarer – rammene for hvordan vi møter studietiden og hverandre.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {pillars.map((p, i) => (
              <article
                key={p.title}
                className="glass-card p-8 sm:p-10 text-center flex flex-col items-center group"
              >
                <span
                  className="italic-serif gold-text text-5xl md:text-6xl font-medium leading-none mb-4 transition-transform duration-500 group-hover:scale-110"
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="italic-serif text-2xl md:text-3xl mb-3">{p.title}</h3>
                <span className="block h-px w-10 bg-gradient-to-r from-transparent via-[#6a95d6] to-transparent mb-5" />
                <p className="text-white/70 leading-relaxed">{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* === Feature strip === */}
      <section className="relative w-full py-20 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-[#4a7dc6]/25 via-transparent to-transparent blur-2xl" />
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.6)]">
              <Image
                src="/assets/images/backgroundimg_infovars.avif"
                alt="Broderskapet Unity på arrangement"
                width={800}
                height={600}
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
          <div>
            <span className="eyebrow">Bli en del av Unity</span>
            <span className="divider-gold left" />
            <h2 className="italic-serif text-4xl md:text-5xl leading-tight mb-5">
              Et nettverk bygget for <span className="gold-text">livet etter studiet.</span>
            </h2>
            <p className="text-white/70 leading-relaxed mb-6">
              Opptak skjer to ganger i året. Kom innom en uforpliktende infovors,
              møt medlemmene, og opplev fellesskapet før du søker.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/infovors" className="gold-btn">Kommende infovors</Link>
              <Link href="/medlemmer" className="ghost-btn">Møt medlemmene</Link>
            </div>
          </div>
        </div>
      </section>

      <InstagramEmbed />
    </>
  );
};

export default Home;
