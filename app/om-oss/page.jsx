import { getCachedSiteContent } from "@utils/cache";
import { mergeContent } from "@utils/content";
import { JsonLd, SITE_URL, aboutPageLd, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@utils/seo";

export const dynamic = "force-dynamic";

const ABOUT_DESCRIPTION =
  "Les historien om Broderskapet Unity – studentforeningen ved Norges miljø- og biovitenskapelige universitet (NMBU) i Ås, stiftet i 2005. Siden den gang har vi bygget et fellesskap på samhold, akademia og veldedighet.";

export const metadata = {
  title: "Om oss",
  description: ABOUT_DESCRIPTION,
  keywords: [
    "Om Broderskapet Unity",
    "historie Broderskapet Unity",
    "Unity NMBU historie",
    "studentforening NMBU 2005",
    "Founding Fathers Unity",
    "studentforening Ås historie",
  ],
  alternates: { canonical: "/om-oss" },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    title: "Om Broderskapet Unity – studentforening ved NMBU siden 2005",
    description: ABOUT_DESCRIPTION,
    url: `${SITE_URL}/om-oss`,
    type: "article",
  },
  twitter: {
    ...BASE_TWITTER,
    title: "Om Broderskapet Unity",
    description: ABOUT_DESCRIPTION,
  },
};

const OM_OSS_LD = [
  aboutPageLd({
    url: `${SITE_URL}/om-oss`,
    name: "Om Broderskapet Unity",
    description: ABOUT_DESCRIPTION,
  }),
  breadcrumbLd([
    { name: "Forsiden", url: SITE_URL },
    { name: "Om oss", url: `${SITE_URL}/om-oss` },
  ]),
];

const DEFAULTS = {
  historieText:
    'Året er 2005, og det første kullet ved Universitetet for miljø- og biovitenskap står spent på Pentagonplenen for å ta imot de sagnomsuste studentforeningene ved daværende UMB. Én etter én gjør de sin inntreden med sang, høylytte skåler og de merkeligste plagg – bærere av en kultur utviklet gjennom høgskolens 110 år. Den nye universitetsstatusen trakk derimot til seg en helt ny type søkere.\n\nBlant dem var foreningens «Founding Fathers» – som skjebnen ville ha det, alle plassert i Casinoblokken på Pentagon. Ingen av de eksisterende foreningene appellerte til dem, men de var fast bestemt på å ta del i foreningslivet. Valget ble derfor enkelt: De skulle starte noe eget.\n\nEn solrik septemberdag bestemte Henrik Aasgaard, Martin Martinsen, Ole Kristian Jonsrud og Henrik Schwabe seg for å skape en studentforening som skulle stå i kontrast til det tradisjonelle foreningslivet på Ås. De samlet med seg ytterligere seks medstudenter, og sammen utgjorde de grunnleggerne av en forening som i løpet av få år skulle dominere foreningsbildet ved NMBU.\n\nGrunnleggerne ville at foreningen skulle øke det sosiale utbyttet – både for medlemmene og for studentene ved NMBU. Derfor satte de seg en todelt visjon:\n\n1. Bli en av de ledende foreningene ved NMBU.\n2. Bygge et nettverk som varer forbi studietiden – der samholdet som skapes i studieårene fortsetter å gagne både nåværende og tidligere medlemmer.\n\nSlik ble de tre grunnpilarene våre til: samhold, akademia og veldedighet.',
  resultatText:
    "Arbeidet som legges ned i Unity gir resultater – ikke minst faglig. Samtidig er det gledelig å se hvordan samholdet har hjulpet mange av medlemmene våre til gode jobber i næringslivet etter studiene. I dag finner du tidligere medlemmer i flere av de globale selskapene og organisasjonene som står øverst på ønskelisten til norske studenter.\n\nKontakten med tidligere medlemmer – alumni – gir oss muligheten til å dra nytte av erfaringene deres. Det gjør oss bedre forberedt på det som venter den dagen vi forlater studietilværelsen på Ås og skal ut i arbeidslivet.\n\nDet som gjør oss unike, er at vi bygger hverandre opp. Hvert medlem har sitt eget driv – om målet er å drive gård, starte egen virksomhet eller klatre i næringslivet, spiller ingen rolle. Vi tror det sterke samholdet er den viktigste grunnen til at medlemmene våre lykkes med det de brenner for – og grunnlaget for det er at kjemien i gruppa stemmer.\n\nGjennom årene har Broderskapet Unity satt sitt preg på agrarmetropolen – med UKA-barer, revyer, motivasjonsforedrag og andre innslag. Vi har blant annet satt opp revyene «300», «Glorious Basterds», «Paradise Unity» og «Jubileumsrevy: ALLE HATER UNITY», og lagt ned enorme mengder arbeid i å gi deltakerne på UKA i Ås en fullverdig utestedsopplevelse med barer som «Sensation White», «The Bank», «Børsen» og «The Jungle». Hvert år arrangerer foreningen utenlandstur om høsten og hyttetur til Filefjell i vårsemesteret. I tillegg er vi stolte av United Aid – veldedighetsorganisasjonen vi stiftet i 2011 sammen med Feminin & Fornem.",
};

function Paragraphs({ text, dropCap = false }) {
  const paragraphs = text.split("\n\n");
  return paragraphs.map((para, i) => (
    <p key={i} className={dropCap && i === 0 ? "first-paragraph" : ""}>
      {para.split("\n").map((line, j, arr) => (
        <span key={j}>
          {line}
          {j < arr.length - 1 && <br />}
        </span>
      ))}
    </p>
  ));
}

async function getOmOssContent() {
  try {
    const data = await getCachedSiteContent("om-oss");
    if (data) return data;
  } catch (error) {
    console.error("Feil ved henting av om-oss-innhold:", error);
  }
  return {};
}

const Page = async () => {
  const saved = await getOmOssContent();
  const content = mergeContent(DEFAULTS, saved);
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  return (
    <>
      <JsonLd data={OM_OSS_LD} />
      {/* Fast bakgrunnsbilde med subtilt fargefilter */}
      {bgStyle && (
        <div className="om-bg" style={bgStyle} aria-hidden="true" />
      )}
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/55 to-black/85" />
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(900px_500px_at_50%_0%,rgba(74,125,198,0.22),transparent_70%)] pointer-events-none" />

      <section className="relative w-full text-white pt-36 pb-24 px-6">
        {/* Hero headline */}
        <div className="max-w-5xl mx-auto text-center mb-20 animate-fade-up">
          <span className="eyebrow">Siden 2005 · NMBU · Ås</span>
          <span className="divider-gold" />
          <h1 className="italic-serif text-5xl sm:text-6xl md:text-7xl leading-[1.05]">
            Vår <span className="gold-text">historie</span>
          </h1>
          <p className="mt-6 text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            En forening startet av studenter som ville skape noe eget – og
            bygge et fellesskap som varer langt forbi studietiden.
          </p>
        </div>

        {/* Two-column magazine layout */}
        <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 animate-fade-up delay-2">
          <article className="glass-card p-8 sm:p-10 md:p-12 om-article">
            <h2 className="italic-serif text-3xl md:text-4xl mb-6">
              Grunnleggelsen
            </h2>
            <span className="block h-px w-12 bg-gradient-to-r from-[#6a95d6] to-transparent mb-8" />
            <div className="om-prose">
              <Paragraphs text={content.historieText} dropCap />
            </div>
          </article>

          <article className="glass-card p-8 sm:p-10 md:p-12 om-article lg:mt-20">
            <h2 className="italic-serif text-3xl md:text-4xl mb-6">
              Hvor vi står i dag
            </h2>
            <span className="block h-px w-12 bg-gradient-to-r from-[#6a95d6] to-transparent mb-8" />
            <div className="om-prose">
              <Paragraphs text={content.resultatText} />
            </div>
          </article>
        </div>
      </section>

      <style>{`
        .om-bg {
          position: fixed;
          inset: 0;
          z-index: -2;
          background-image: var(--page-bg);
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          background-attachment: fixed;
          filter: brightness(0.55) blur(2px);
        }
        @media (max-width: 640px) {
          .om-bg {
            background-attachment: scroll;
          }
        }
        .om-prose {
          font-family: "Inter", sans-serif;
          color: rgba(255, 255, 255, 0.82);
          line-height: 1.9;
          font-weight: 300;
          font-size: 1rem;
        }
        .om-prose p {
          margin-bottom: 1.2rem;
        }
        .om-prose p:last-child {
          margin-bottom: 0;
        }
        .om-prose .first-paragraph::first-letter {
          font-family: 'Playfair Display', serif;
          font-style: italic;
          font-weight: 500;
          float: left;
          font-size: 3.8rem;
          line-height: 0.9;
          padding: 0.25rem 0.6rem 0 0;
          background: linear-gradient(135deg, #e4eeff, #6a95d6);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
      `}</style>
    </>
  );
};

export default Page;
