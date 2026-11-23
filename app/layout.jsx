import { Inter, Playfair_Display } from "next/font/google";
import "@styles/globals.css";
import { JsonLd, ROOT_JSON_LD, SITE_URL, BASE_OPEN_GRAPH, BASE_TWITTER } from "@lib/seo";

// Selvhostet via next/font: ingen ekstra forespørsel til Google og ingen
// tekst som hopper når fonten lastes.
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-serif",
});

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
  themeColor: "#04060e",
};

const RootLayout = ({ children }) => (
  <html lang="nb-NO" className={`${inter.variable} ${serif.variable}`}>
    <body>
      <JsonLd data={ROOT_JSON_LD} />
      {children}
    </body>
  </html>
);

export default RootLayout;
