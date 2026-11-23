import Link from "next/link";
import { getPageContent } from "@lib/server/pageContent";
import "@styles/infovors.css";
import { osloIso } from "@lib/content";
import { JsonLd, SITE_URL, eventLd, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

export const metadata = {
  title: "Infovors",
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
    ...BASE_OPEN_GRAPH,
    title: "Infovors – Broderskapet Unity",
    description:
      "Lær mer om Broderskapet Unity på en uforpliktende infovors-kveld.",
    url: `${SITE_URL}/infovors`,
    type: "website",
  },
  twitter: {
    ...BASE_TWITTER,
    title: "Infovors – Broderskapet Unity",
    description:
      "Uforpliktende kveld der du kan lære om foreningen og møte medlemmene.",
  },
};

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
  if (Number.isNaN(day) || month === undefined || hour > 23 || minute > 59) return null;
  return osloIso(year, month, day, hour, minute);
}

// Litt slingringsmonn, så arrangementet vises ut kvelden det skjer.
function isUpcoming(iso) {
  return !!iso && new Date(iso).getTime() > Date.now() - 24 * 3600 * 1000;
}

const InfovorsPage = async () => {
  const content = await getPageContent("infovors");
  const bgStyle = content.bgImage
    ? { "--page-bg": `url("${content.bgImage}")` }
    : undefined;

  const startDate = tryParseDate(content.details);
  const eventLocation = (content.details || "").match(/\bi\s+([A-ZÆØÅ][^,.]*?\s*\d+[A-ZÆØÅ]?)\b/);
  const ld = [INFOVORS_LD_BASE];
  // Bare kommende arrangementer skal ut som Event – ellers viser Google en
  // gammel dato som om den fortsatt gjelder.
  if (isUpcoming(startDate)) {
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

  const title = content.title || "Broderskapet Unity inviterer til infovors";
  const titleRest = title.startsWith("Broderskapet Unity")
    ? title.slice("Broderskapet Unity".length).trim()
    : null;

  return (
    <div className="infovors-page" style={bgStyle}>
      <JsonLd data={ld} />
      <article className="infovors-content">
        <span className="infovors-divider" />
        <h1>
          {titleRest ? (
            <>
              Broderskapet Unity <span className="gold">{titleRest}</span>
            </>
          ) : (
            title
          )}
        </h1>
        <p>{content.description}</p>

        {content.details && (
          <div className="info-details">{content.details}</div>
        )}

        <p style={{ marginTop: "1.5rem", marginBottom: "0.5rem", opacity: 0.85 }}>
          Interessert i å søke?
        </p>
        <Link className="info-button" href="/soknad">
          Slik søker du
        </Link>
      </article>
    </div>
  );
};

export default InfovorsPage;
