import "@styles/soknad.css";
import { getCachedSiteContent } from "@lib/cache";
import { mergeContent } from "@lib/content";
import { JsonLd, SITE_URL, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

import { failUnlessBuilding } from "@lib/isr";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

export const metadata = {
  title: "Søknad",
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
    ...BASE_OPEN_GRAPH,
    title: "Søk opptak til Broderskapet Unity",
    description:
      "Bli en del av Broderskapet Unity – studentforening ved NMBU. Opptak hver høst.",
    url: `${SITE_URL}/soknad`,
    type: "website",
  },
  twitter: {
    ...BASE_TWITTER,
    title: "Søk opptak til Broderskapet Unity",
    description:
      "Studentforening ved NMBU, bygget på samhold, akademia og veldedighet.",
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
    failUnlessBuilding(error, "Feil ved henting av søknadsinnhold:");
  }
  return {};
}

const DEFAULTS = {
  deadline: "",
  semester: "Høstopptak",
  introText:
    "I Broderskapet Unity får du muligheter du ellers ikke ville fått – kurs, foredrag, utenlandsturer og erfaringer du tar med deg videre. Gjennom årene i foreningen vokser du både personlig og faglig. Vi utfordrer hverandre – og presterer bedre sammen enn hver for oss. Hver høst arrangerer vi uforpliktende kvelder der vi kan bli kjent med deg – og du med oss.",
  aboutText:
    "Broderskapet Unity er foreningen for deg som vil få mest mulig ut av studietiden. Med samhold, akademia og veldedighet i bunn sørger vi for at årene dine ved NMBU ikke bare blir minner for livet, men også at du står bedre rustet for tiden etterpå. Som medlem knytter du kontakter i arbeidslivet og blir en del av et fellesskap som gjør mye gøy sammen.",
  opptakInfo:
    "Vi har opptak én gang i året, ved starten av høstsemesteret. Følg oss på Instagram for oppdatert informasjon.",
};

const Page = async () => {
  const saved = await getSoknadContent();
  const content = mergeContent(DEFAULTS, saved);
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  return (
    <div className="soknad-page" style={bgStyle}>
      <JsonLd data={SOKNAD_LD} />
      <div className="soknad-wrapper">
        <header className="soknad-hero">
          <span className="eyebrow">NMBU · {content.semester}</span>
          <span className="divider-gold" />
          <h1>
            Vil du bli med <span className="gold">i Unity?</span>
          </h1>
        </header>

        <div className="soknad-content">
          <p>{content.introText}</p>
          <p>{content.aboutText}</p>
          <p>{content.opptakInfo}</p>

          <h2>Søknaden</h2>
          <h3>Dette må være med</h3>
          <ol className="soknad-list">
            <li>Navn</li>
            <li>Bilde</li>
            <li>Alder</li>
            <li>Studieretning</li>
            <li>Telefonnummer</li>
            <li>Hjemsted</li>
          </ol>

          <h3>Veiledende spørsmål</h3>
          <ul className="soknad-questions">
            <li>Fortell litt om deg selv og hva du interesserer deg for.</li>
            <li>Hvorfor søker du Broderskapet Unity?</li>
            <li>Hva vil du bidra med som medlem av foreningen?</li>
          </ul>

          <p>
            Send søknaden din som PDF til{" "}
            <a href="mailto:styret@broderskapetunity.no">
              <strong>styret@broderskapetunity.no</strong>
            </a>
            .
          </p>

          <p className="soknad-deadline">
            {content.deadline ? (
              <>
                Søknadsfristen for <strong>{content.semester}</strong> er{" "}
                <strong>{content.deadline}</strong>.
              </>
            ) : (
              <>Søknadsfristen for neste opptak legges ut på Instagram.</>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Page;
