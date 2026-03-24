import "@styles/globals.css";
import RootLayoutClient from "@components/RootLayoutClient";

export const metadata = {
  title: "Unity",
  description: "Unity main site",
  icons: {
    icon: "/favicon.ico",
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
