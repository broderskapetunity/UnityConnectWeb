import "@styles/globals.css";
import Nav from "@components/Nav";

export const metadata = {
  title: "Unity Connect",
  description: "Finn medlemmer og bygg forbindelser"
};

const RootLayout = ({ children }) => {
  return (
    <html lang="no">
      <body>
        <div className="main">
          <div className="gradient" />
        </div>
        <main className="app">
          <Nav />
          {children}
        </main>
      </body>
    </html>
  );
};

export default RootLayout;
