import "@styles/connect.css";
import Nav from "@components/Nav";
import Footer from "@components/Footer";
import { AuthProvider } from "@utils/useAuth";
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
