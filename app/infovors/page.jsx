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
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  return (
    <div className="infovors-page" style={bgStyle}>
      <article className="infovors-content">
        <span className="infovors-eyebrow">Uforpliktende · Åpent for alle</span>
        <span className="infovors-divider" />
        <h1>
          Broderskapet Unity <span className="gold">inviterer til infovors</span>
        </h1>
        <p>{content.description}</p>

        {content.details && (
          <div className="info-details">{content.details}</div>
        )}

        <p style={{ marginTop: "1.5rem", marginBottom: "0.5rem", opacity: 0.85 }}>
          Interessert i å søke?
        </p>
        <a className="info-button" href="/soknad">
          Les om søknadsprosessen
        </a>
      </article>
    </div>
  );
};

export default InfovorsPage;
