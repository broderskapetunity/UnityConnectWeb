import "@styles/globals.css";
import Nav from "@components/Nav";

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
      {children}
    </>
  );
};

export default RootLayout;
