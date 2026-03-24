import "@styles/soknad.css";
import { getCachedSiteContent } from "@utils/cache";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Søknad – Bli medlem",
  description:
    "Søk opptak til Broderskapet Unity ved NMBU. Vi har opptak hvert semester – les mer om søknadsprosessen og hva vi ser etter.",
  openGraph: {
    title: "Søk opptak til Broderskapet Unity",
    description: "Bli en del av Broderskapet Unity – studentforeningen ved NMBU med fokus på samhold, akademia og veldedighet.",
  },
};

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
  deadline: "Søndag 07.09.25 kl\u00A023:59",
  semester: "HØSTOPPTAK 2025",
  introText:
    "Broderskapet Unity vil gi deg muligheten til å oppleve, lære og ta del i ting som ellers du aldri ville fått muligheten til – i form av kursing og foredrag, erfaringer og utenlandsturer. Gjennom dine år i Broderskapet Unity vil du vokse både personlig og faglig. Vi bringer deg ut av komfortsonen og sammen oppnår vi bedre resultater! Hvert halvår har vi opptak hvor vi arrangerer uforpliktende kvelder slik at vi får muligheten til å bli kjent med akkurat DEG!",
  aboutText:
    "Broderskapet Unity er studentforeningen for deg som vil oppleve den ultimate studietilværelsen. Gjennom våre tre grunnpilarer – samhold, akademia og veldedighet – kan vi garantere at dine år ved Norges miljø- og biovitenskapelige universitet ikke bare blir et minne for livet, men også at du blir bedre rustet for tiden etter studiet. Som medlem vil du knytte nære relasjoner til arbeidslivet og være en del av et fantastisk felleskap som gjør mye gøy sammen.",
  opptakInfo:
    "Broderskapet Unity har opptak to ganger i året, et ved høstsemesteret og et ved vårsemesteret. Følg vår Instagram for mer informasjon.",
};

const Page = async () => {
  const saved = await getSoknadContent();
  const content = { ...DEFAULTS, ...saved };

  return (
    <div className="soknad-page">
      <div className="soknad-content">
        <h1>Ønsker du den ultimate studenttilværelsen?</h1>
        <p>{content.introText}</p>
        <p>{content.aboutText}</p>
        <p>{content.opptakInfo}</p>
        <h2>Søknad</h2>
        <ol className="soknad-list">
          <li>Navn</li>
          <li>Bilde</li>
          <li>Alder og fødselsår</li>
          <li>Studieretning</li>
          <li>Telefonnummer</li>
          <li>Hjemsted</li>
        </ol>
        <p>Nedenfor er tre veiledende spørsmål som bør besvares i søknaden:</p>
        <ul className="soknad-questions">
          <li>Fortell om deg selv og hva dine interesser er.</li>
          <li>Hvorfor søker du Broderskapet Unity?</li>
          <li>Hva kommer du til å bidra med som eventuelt medlem av vår forening?</li>
        </ul>
        <p>
          Søknaden din sendes som PDF til
          <a href="mailto:styret@broderskapetunity.no">
            {" "}
            <b>styret@broderskapetunity.no</b>
          </a>
        </p>
        <p>
          Søknadsfristen for {content.semester} er {content.deadline}!
        </p>
      </div>
    </div>
  );
};

export default Page;
