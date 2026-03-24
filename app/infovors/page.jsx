import "@styles/infovors.css";
import { getCachedSiteContent } from "@utils/cache";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Infovors – Bli kjent med Unity",
  description:
    "Kom på infovors og bli kjent med Broderskapet Unity ved NMBU. Uforpliktende kveld der du kan lære mer om foreningen og medlemmene.",
  openGraph: {
    title: "Infovors – Broderskapet Unity",
    description: "Lær mer om Broderskapet Unity på en uforpliktende infovors-kveld.",
  },
};

async function getInfovorsContent() {
  try {
    const data = await getCachedSiteContent("infovors");
    if (data) return data;
  } catch (error) {
    console.error("Feil ved henting av infovors-innhold:", error);
  }
  return {
    title: "Broderskapet Unity inviterer til infovors",
    description:
      "Har du lyst til å lære mer om foreningslivet eller ønsker du en helt uforpliktende kveld med en av Ås mest ettertraktede foreninger?",
    details:
      "Høstsemesteret 2025 inviterer vi til infovors 5. September i Herumveien 25B kl 18:00. Ta med en venn eller flere, så møter vi deg ved døren.",
  };
}

const InfovorsPage = async () => {
  const content = await getInfovorsContent();

  return (
    <div className="infovors-page">
      <article className="infovors-content">
        <h1>{content.title}</h1>
        <p>{content.description}</p>
        <p>{content.details}</p>
        <p>Interessert i å søke?</p>
        <a className="info-button" href="/soknad">
          Les om søknadsprosessen
        </a>
      </article>
    </div>
  );
};

export default InfovorsPage;
