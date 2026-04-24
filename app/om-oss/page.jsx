import { getCachedSiteContent } from "@utils/cache";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Om oss",
  description:
    "Les historien om Broderskapet Unity – studentforeningen ved NMBU som siden 2005 har bygget samhold, akademia og veldedighet i Ås.",
  openGraph: {
    title: "Om Broderskapet Unity",
    description: "Historien bak Broderskapet Unity ved NMBU – fra grunnleggelsen i 2005 til i dag.",
  },
};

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

  return (
    <>
      {/* Fixed background image with dark gradient */}
      <div className="fixed inset-0 -z-20">
        <img
          src="/assets/images/backgroundimg_frontpage.avif"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-black/80 via-black/70 to-black/90" />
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
            <span className="eyebrow">Kapittel I</span>
            <h2 className="italic-serif text-3xl md:text-4xl mt-2 mb-6">
              Grunnleggelsen
            </h2>
            <span className="block h-px w-12 bg-gradient-to-r from-[#6a95d6] to-transparent mb-8" />
            <div className="om-prose">
              <Paragraphs text={content.historieText} dropCap />
            </div>
          </article>

          <article className="glass-card p-8 sm:p-10 md:p-12 om-article lg:mt-20">
            <span className="eyebrow">Kapittel II</span>
            <h2 className="italic-serif text-3xl md:text-4xl mt-2 mb-6">
              Resultatet
            </h2>
            <span className="block h-px w-12 bg-gradient-to-r from-[#6a95d6] to-transparent mb-8" />
            <div className="om-prose">
              <Paragraphs text={content.resultatText} />
            </div>
          </article>
        </div>

        {/* Quote / pillar reinforcement */}
        <div className="relative max-w-3xl mx-auto mt-28 text-center animate-fade-up">
          <p className="italic-serif text-2xl md:text-3xl leading-snug text-white/90">
            «Samhold, akademia og veldedighet – våre tre grunnpilarer.»
          </p>
          <span className="divider-gold mt-6" />
          <p className="eyebrow text-white/50 mt-2">Broderskapet Unity</p>
        </div>
      </section>

      <style>{`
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
