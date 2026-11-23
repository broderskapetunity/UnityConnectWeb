import { JsonLd, SITE_URL, aboutPageLd, breadcrumbLd, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";
import { getPageContent } from "@lib/server/pageContent";
import "@styles/om-oss.css";

// Statisk side som fornyes ved endringer fra adminpanelet (revalidatePath),
// og ellers senest hver time.
export const revalidate = 3600;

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

function Paragraphs({ text }) {
  const paragraphs = text.split("\n\n");
  return paragraphs.map((para, i) => (
    <p key={i}>
      {para.split("\n").map((line, j, arr) => (
        <span key={j}>
          {line}
          {j < arr.length - 1 && <br />}
        </span>
      ))}
    </p>
  ));
}

const Page = async () => {
  const content = await getPageContent("om-oss");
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

      <section className="relative w-full text-white pt-36 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.05]">
            Vår historie
          </h1>
          <p className="mt-5 text-white/75 text-lg leading-relaxed">
            Unity ble startet av studenter på Ås i 2005 som ville lage noe
            eget. Her er historien, og hvor vi står i dag.
          </p>

          {/* Én lesekolonne – lettere å lese enn to kort ved siden av hverandre */}
          <article className="om-article mt-14">
            <h2 className="font-serif-display text-3xl mb-5">Grunnleggelsen</h2>
            <div className="om-prose">
              <Paragraphs text={content.historieText} />
            </div>
          </article>

          <article className="om-article mt-14 border-t border-white/10 pt-14">
            <h2 className="font-serif-display text-3xl mb-5">Hvor vi står i dag</h2>
            <div className="om-prose">
              <Paragraphs text={content.resultatText} />
            </div>
          </article>
        </div>
      </section>

    </>
  );
};

export default Page;
