import "@styles/globals.css";
import RootLayoutClient from "@components/RootLayoutClient";
import { JsonLd, ROOT_JSON_LD, SITE_URL, BASE_OPEN_GRAPH, BASE_TWITTER } from "@utils/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Broderskapet Unity – studentforening ved NMBU",
    template: "%s | Broderskapet Unity",
  },
  description:
    "Broderskapet Unity er en studentforening ved NMBU i Ås, stiftet i 2005. Vi bygger på samhold, akademia og veldedighet.",
  keywords: [
    "Broderskapet Unity",
    "Unity NMBU",
    "studentforening NMBU",
    "studentforening Ås",
    "linjeforening Ås",
    "United Aid NMBU",
    "Norges miljø- og biovitenskapelige universitet",
    "Ås studentliv",
    "samhold akademia veldedighet",
    "broderskap NMBU",
  ],
  authors: [{ name: "Broderskapet Unity", url: SITE_URL }],
  creator: "Broderskapet Unity",
  publisher: "Broderskapet Unity",
  category: "Studentforening",
  openGraph: {
    ...BASE_OPEN_GRAPH,
    url: SITE_URL,
    title: "Broderskapet Unity – studentforening ved NMBU",
    description:
      "Studentforening ved NMBU i Ås, stiftet i 2005. Samhold, akademia og veldedighet.",
  },
  twitter: {
    ...BASE_TWITTER,
    title: "Broderskapet Unity – studentforening ved NMBU",
    description:
      "Studentforening ved NMBU, bygget på samhold, akademia og veldedighet.",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

const RootLayout = ({ children }) => (
  <html lang="nb-NO">
    <body>
      <JsonLd data={ROOT_JSON_LD} />
      <RootLayoutClient>{children}</RootLayoutClient>
    </body>
  </html>
);

export default RootLayout;
