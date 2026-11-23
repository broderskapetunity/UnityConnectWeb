import "@styles/connect.css";
import Nav from "@components/connect/Nav";
import Footer from "@components/connect/Footer";
import { AuthProvider } from "@lib/client/useAuth";
import { Suspense } from "react";

export const metadata = {
  title: "Unity Connect",
  description: "Medlemsportal for Broderskapet Unity",
  robots: { index: false, follow: false },
};

const ConnectLayout = ({ children }) => (
  <AuthProvider>
    <Nav />
    <main className="connect-shell">
      <div className="connect-container">
        <Suspense>{children}</Suspense>
      </div>
    </main>
    <Footer />
  </AuthProvider>
);

export default ConnectLayout;
