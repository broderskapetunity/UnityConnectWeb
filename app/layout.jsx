import "@styles/globals.css";
import RootLayoutClient from "@components/RootLayoutClient";

const SITE_URL = "https://broderskapetunity.no";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Broderskapet Unity – Studentforening ved NMBU",
    template: "%s | Broderskapet Unity",
  },
  description:
    "Broderskapet Unity er en studentforening ved NMBU med fokus på samhold, akademia og veldedighet. Bli med i et nettverk som varer livet ut.",
  keywords: [
    "Broderskapet Unity",
    "studentforening",
    "NMBU",
    "Ås",
    "samhold",
    "akademia",
    "veldedighet",
    "United Aid",
  ],
  authors: [{ name: "Broderskapet Unity" }],
  icons: { icon: "/favicon.png" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: SITE_URL,
    siteName: "Broderskapet Unity",
    title: "Broderskapet Unity – Studentforening ved NMBU",
    description:
      "Studentforening ved NMBU med fokus på samhold, akademia og veldedighet.",
    images: [{ url: "/assets/images/SAV.avif", width: 600, height: 600, alt: "Broderskapet Unity logo" }],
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
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

const RootLayout = ({ children }) => (
  <html lang="no">
    <body>
      <RootLayoutClient>{children}</RootLayoutClient>
    </body>
  </html>
);

export default RootLayout;
