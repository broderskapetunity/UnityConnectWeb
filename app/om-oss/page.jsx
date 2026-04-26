import { getCachedSiteContent } from "@utils/cache";
import { JsonLd, SITE_URL, aboutPageLd, breadcrumbLd } from "@utils/seo";

export const dynamic = "force-dynamic";

const ABOUT_DESCRIPTION =
  "Les historien om Broderskapet Unity – studentforeningen ved Norges miljø- og biovitenskapelige universitet (NMBU) i Ås, stiftet i 2005. Vi har siden den gang bygget samhold, akademia og veldedighet.";

export const metadata = {
  title: "Om oss – Broderskapet Unity siden 2005",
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
    title: "Om Broderskapet Unity – studentforening ved NMBU siden 2005",
    description: ABOUT_DESCRIPTION,
    url: `${SITE_URL}/om-oss`,
    type: "article",
  },
  twitter: {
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
    'Året er 2005 og 1.kull av Universitet for miljø– og biovitenskap står spent avventende på Pentagonplenen for å ta i mot de sagnomsuste studentforeningene ved daværende UMB. En etter en gjør de sin inntreden ved sang, høylytte skåler og iført de merkeligste plagg. De representerer en kultur som har utviklet seg i løpet av høgskolens 110 år. Skolens nye universitetsstatus i 2005 tiltrakk seg derimot en helt ny søkerskare.\n\nForeningens "founding fathers" var blant denne søkerskaren og skjebnebestemt var de alle plassert i Casinoblokken på Pentagon. Felles for disse var at ingen av de eksisterende foreningene appellerte til dem, men de var fast bestemt på at de skulle være en del av foreningslivet. Dermed var valget enkelt, de skulle starte noe eget.\n\nEn solrik septemberdag bestemte Henrik Aasgaard, Martin Martinsen, Ole Kristian Jonsrud og Henrik Schwabe seg for å utvikle grunnkonseptet av en studentforening som skulle representere kontrasten av det tradisjonelle foreningslivet på Ås. For å videreutvikle konseptet samlet vi de ytterlige 6 medstudenter, sammen utgjorde de the Founding Fathers av en forening som om få år skulle dominere foreningsbildet ved NMBU.\n\nGrunnleggerne bestemte at foreningen skulle rette fokuset mot å øke foreningens samt NMBU-studentenes sosiale utbytte. De bestemte seg derfor for å forfølge en 2-delt visjon:\n\n1. Bli en av de ledende foreningene ved NMBU.\n2. Bygge et nettverk vi kan dra nytte av etter studietiden, samt at det sterke samholdet som foreningsmedlemmene bygger opp i løpet av studietiden skulle gagne nåværende og tidligere medlemmer gjennom gjensidig og kontinuerlig samarbeid.\n\nVåre tre grunnpilarer ble et faktum: Samhold, akademia og veldedighet.',
  resultatText:
    "Gevinsten av det arbeidet som har blitt lagt ned og resultatene som er oppnådd gjennom Unity har bidratt til at vi har fått bedre faglige resultater. Samtidig er det utrolig gledelig å se hvordan samholdet har hjulpet mange av våre foreningsmedlemmer til å nå gode jobber i næringslivet etter endt studie. I dag representerer vi flere globale selskaper og organisasjoner som er på toppen av ønskelisten til Norges studenter.\n\nSamholdet mellom tidligere medlemmer (Alumni) gir oss en unik mulighet til å dra nytte av deres erfaringer. Resultatet er at vi blir bedre forberedt på å møte morgendagens utfordringer når vi skal ta en fot utenfor komfortsonen på Ås og inn i realiteten, noe enhver student venter etter endt utdannelse.\n\nDet som gjør oss unike er samholdets synergier av å bygge hverandre opp. Ønsket om å bli bedre på de fagområdene som driver det spesifikke foreningsmedlemmet er essensielt. Hvorvidt det er å bli bedre forberedt på å drive sin gård, starte sin egen virksomhet, eller klatre karrierestigen i næringslivet er irrelevant. Vi mener det er samholdets styrke som er den viktigste driveren for at medlemmene våre ønsker å lykkes med sin lidenskap, og byggesteinen for nettopp det er at kjemien klaffer i gruppa.\n\nI årene som har gått har Broderskapet Unity hatt en stor tilstedeværelse i agrarmetropolen, gjennom UKA barer, revyer, motivasjonsforedrag og andre innslag. Broderskapet Unity har blant annet hatt revyer som, «300», «Glorious Basterds», «Paradise Unity» og «Jubileumsrevy: ALLE HATER UNITY». Samtidig er det lagt ned enorme arbeidsmengder for å gi deltakerne på UKA i Ås en fullverdig utestedsopplevelse med barer som «Sensation White», «The Bank», «Børsen» og «The Jungle». Foreningen arrangerer hvert år en utenlandsreise på høsten og en hyttetur til Filejell i vårsemesteret. I tillegg er vi utrolig stolte over vårt samarbeidsprosjekt med Feminin & Fornem, United Aid som er en veldedighetsorganisasjon stiftet i 2011.",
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
  const content = { ...DEFAULTS, ...saved };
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
            En forening født av ambisjonen om noe eget – og av ønsket om å bygge
            et fellesskap som varer langt forbi studietiden.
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
              Resultatet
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
