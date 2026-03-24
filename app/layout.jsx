import "@styles/globals.css";
import RootLayoutClient from "@components/RootLayoutClient";

export const metadata = {
  title: {
    default: "Broderskapet Unity",
    template: "%s | Unity",
  },
  description: "Broderskapet Unity – Samhold, Akademia og Veldedighet ved NMBU",
  icons: { icon: "/favicon.png" },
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
