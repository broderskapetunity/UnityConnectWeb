"use client";
import "@styles/globals.css";
import MainNav from "@components/MainNav";
import { usePathname } from "next/navigation";

export const metadata = {
  title: "Unity",
  description: "Unity main site",
};

const RootLayout = ({ children }) => {
  const pathname = usePathname();
  const showNav = !pathname.startsWith("/connect");
  return (
    <html lang="no">
      <body>
        <div className="main">
          <div className="gradient" />
        </div>
        {showNav && <MainNav />}
        <main className="app">{children}</main>
      </body>
    </html>
  );
};

export default RootLayout;
