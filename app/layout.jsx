import "@styles/globals.css";
import Nav from "../components/Nav";
import Provider from "@components/Provider";

export const metadata = {
  title: "Unity Connect",
  description: "Finn medlemmer og bygg forbindelser"
};

const RootLayout = ({ children }) => {
  return (
    <html lang="no">
      <body>
        <Provider>
          <div className="main">
            <div className="gradient" />
          </div>
          <main className="app">
            <Nav />
            {children}
          </main>
        </Provider>
      </body>
    </html>
  );
};

export default RootLayout;
