import "@styles/globals.css";
import RootLayoutClient from "@components/RootLayoutClient";
import { JsonLd, ROOT_JSON_LD, SITE_URL, ORG_DESCRIPTION } from "@utils/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Broderskapet Unity – Studentforening ved NMBU",
    template: "%s | Broderskapet Unity",
  },
  description:
    "Broderskapet Unity er en studentforening ved NMBU i Ås, stiftet 2005. Tre grunnpilarer: samhold, akademia og veldedighet. Bli med i et nettverk som varer livet ut.",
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
  icons: { icon: "/favicon.png" },
  alternates: {
    canonical: "/",
    languages: { "nb-NO": "/" },
  },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: SITE_URL,
    siteName: "Broderskapet Unity",
    title: "Broderskapet Unity – Studentforening ved NMBU",
    description: ORG_DESCRIPTION,
    images: [
      {
        url: "/assets/images/SAV.avif",
        width: 600,
        height: 600,
        alt: "Broderskapet Unity – Samhold, Akademia, Veldedighet",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Broderskapet Unity – Studentforening ved NMBU",
    description:
      "Studentforening ved NMBU med fokus på samhold, akademia og veldedighet.",
    images: ["/assets/images/SAV.avif"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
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
