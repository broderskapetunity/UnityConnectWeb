import "@styles/infovors.css";
import { getCachedSiteContent } from "@utils/cache";
import { JsonLd, SITE_URL, eventLd, breadcrumbLd } from "@utils/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Infovors – Bli kjent med Broderskapet Unity",
  description:
    "Kom på infovors og bli kjent med Broderskapet Unity ved NMBU. Uforpliktende kveld der du kan lære om foreningen, møte medlemmene og se om Unity er noe for deg.",
  keywords: [
    "Infovors Broderskapet Unity",
    "Unity infovors NMBU",
    "studentforening infomøte Ås",
    "bli medlem Unity",
    "introduksjonsmøte studentforening NMBU",
  ],
  alternates: { canonical: "/infovors" },
  openGraph: {
    title: "Infovors – Broderskapet Unity",
    description:
      "Lær mer om Broderskapet Unity på en uforpliktende infovors-kveld.",
    url: `${SITE_URL}/infovors`,
    type: "website",
  },
  twitter: {
    title: "Infovors – Broderskapet Unity",
    description:
      "Uforpliktende kveld der du kan lære om foreningen og møte medlemmene.",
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

const INFOVORS_LD_BASE = breadcrumbLd([
  { name: "Forsiden", url: SITE_URL },
  { name: "Infovors", url: `${SITE_URL}/infovors` },
]);

// Hent ut dato fra detaljteksten hvis mulig (f.eks. "5. September")
function tryParseDate(details) {
  if (!details) return null;
  const monthMap = {
    januar: 0, februar: 1, mars: 2, april: 3, mai: 4, juni: 5,
    juli: 6, august: 7, september: 8, oktober: 9, november: 10, desember: 11,
  };
  const m = details.toLowerCase().match(/(\d{1,2})\.\s*(januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember)(?:\s*(\d{4}))?/i);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const month = monthMap[m[2]];
  const year = m[3] ? parseInt(m[3], 10) : new Date().getFullYear();
  const time = details.match(/kl[.\s]*(\d{1,2})[:.]?(\d{2})?/i);
  const hour = time ? parseInt(time[1], 10) : 18;
  const minute = time && time[2] ? parseInt(time[2], 10) : 0;
  const d = new Date(year, month, day, hour, minute);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

const InfovorsPage = async () => {
  const content = await getInfovorsContent();
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  const startDate = tryParseDate(content.details);
  const eventLocation = (content.details || "").match(/i\s+([^,.]+?\s*\d+[A-Z]?)/);
  const ld = [INFOVORS_LD_BASE];
  if (startDate) {
    ld.unshift(
      eventLd({
        name: content.title || "Broderskapet Unity inviterer til infovors",
        description: content.description,
        startDate,
        location: eventLocation
          ? { name: eventLocation[1].trim(), address: eventLocation[1].trim() }
          : { name: "Ås, Norge" },
        url: `${SITE_URL}/infovors`,
      })
    );
  }

  return (
    <div className="infovors-page" style={bgStyle}>
      <JsonLd data={ld} />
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
