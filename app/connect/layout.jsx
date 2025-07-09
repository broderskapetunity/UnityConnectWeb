import "@styles/globals.css";
import Nav from "@components/Nav";
import Footer from "@components/Footer";

export const metadata = {
  title: "Unity Connect",
  description: "Finn medlemmer og bygg forbindelser",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

const RootLayout = ({ children }) => {
  return (
    <>
      <Nav />
      <div className="pt-20 pb-16">{children}</div>
      <Footer />
    </>
  );
};

export default RootLayout;
