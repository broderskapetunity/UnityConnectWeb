import "@styles/soknad.css";
import { getCachedSiteContent } from "@utils/cache";
import { JsonLd, SITE_URL, breadcrumbLd } from "@utils/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Søknad – Bli medlem av Broderskapet Unity",
  description:
    "Søk opptak til Broderskapet Unity ved NMBU. Vi har opptak én gang i året, ved oppstart av høstsemesteret. Les om søknadsprosessen og hva vi ser etter.",
  keywords: [
    "Søk Broderskapet Unity",
    "bli medlem Unity NMBU",
    "opptak studentforening NMBU",
    "søknad studentforening Ås",
    "Unity opptak høst",
    "hvordan bli med i Unity",
  ],
  alternates: { canonical: "/soknad" },
  openGraph: {
    title: "Søk opptak til Broderskapet Unity",
    description:
      "Bli en del av Broderskapet Unity – studentforeningen ved NMBU. Opptak hvert høstsemester.",
    url: `${SITE_URL}/soknad`,
    type: "website",
  },
  twitter: {
    title: "Søk opptak til Broderskapet Unity",
    description:
      "Studentforeningen ved NMBU med fokus på samhold, akademia og veldedighet.",
  },
};

const SOKNAD_LD = breadcrumbLd([
  { name: "Forsiden", url: SITE_URL },
  { name: "Søknad", url: `${SITE_URL}/soknad` },
]);

async function getSoknadContent() {
  try {
    const data = await getCachedSiteContent("soknad");
    if (data) return data;
  } catch (error) {
    console.error("Feil ved henting av søknadsinnhold:", error);
  }
  return {};
}

const DEFAULTS = {
  deadline: "Søndag 07.09.25 kl 23:59",
  semester: "HØSTOPPTAK 2025",
  introText:
    "Broderskapet Unity vil gi deg muligheten til å oppleve, lære og ta del i ting du ellers aldri ville fått muligheten til – i form av kursing og foredrag, erfaringer og utenlandsturer. Gjennom dine år i Broderskapet Unity vil du vokse både personlig og faglig. Vi bringer deg ut av komfortsonen, og sammen oppnår vi bedre resultater. Hver høst arrangerer vi uforpliktende kvelder slik at vi får muligheten til å bli kjent med akkurat deg.",
  aboutText:
    "Broderskapet Unity er studentforeningen for deg som vil oppleve den ultimate studietilværelsen. Gjennom våre tre grunnpilarer – samhold, akademia og veldedighet – kan vi garantere at dine år ved Norges miljø- og biovitenskapelige universitet ikke bare blir et minne for livet, men også at du blir bedre rustet for tiden etter studiet. Som medlem vil du knytte nære relasjoner til arbeidslivet og være en del av et fantastisk felleskap som gjør mye gøy sammen.",
  opptakInfo:
    "Broderskapet Unity har opptak én gang i året, ved oppstart av høstsemesteret. Følg oss på Instagram for mer informasjon.",
};

const Page = async () => {
  const saved = await getSoknadContent();
  const content = { ...DEFAULTS, ...saved };
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  return (
    <div className="soknad-page" style={bgStyle}>
      <JsonLd data={SOKNAD_LD} />
      <div className="soknad-wrapper">
        <header className="soknad-hero">
          <span className="eyebrow">Opptak · NMBU · {content.semester}</span>
          <span className="divider-gold" />
          <h1>
            Ønsker du den <span className="gold">ultimate studietiden?</span>
          </h1>
        </header>

        <div className="soknad-content">
          <p>{content.introText}</p>
          <p>{content.aboutText}</p>
          <p>{content.opptakInfo}</p>

          <h2>Søknaden</h2>
          <h3>Inkluder følgende informasjon</h3>
          <ol className="soknad-list">
            <li>Navn</li>
            <li>Bilde</li>
            <li>Alder og fødselsår</li>
            <li>Studieretning</li>
            <li>Telefonnummer</li>
            <li>Hjemsted</li>
          </ol>

          <h3>Veiledende spørsmål</h3>
          <ul className="soknad-questions">
            <li>Fortell om deg selv og hva dine interesser er.</li>
            <li>Hvorfor søker du Broderskapet Unity?</li>
            <li>Hva kommer du til å bidra med som eventuelt medlem av vår forening?</li>
          </ul>

          <p>
            Søknaden din sendes som PDF til{" "}
            <a href="mailto:styret@broderskapetunity.no">
              <b>styret@broderskapetunity.no</b>
            </a>
          </p>

          <p className="soknad-deadline">
            Søknadsfristen for <strong>{content.semester}</strong> er{" "}
            <strong>{content.deadline}</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Page;
