import "@styles/globals.css";

export const metadata = {
  title: "Unity",
  description: "Unity main site",
};

const RootLayout = ({ children }) => (
  <html lang="no">
    <body>
      <div className="main">
        <div className="gradient" />
      </div>
      <main className="app">{children}</main>
    </body>
  </html>
);

export default RootLayout;
