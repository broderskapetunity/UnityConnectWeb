import MainNav from "@components/site/MainNav";
import SiteFooter from "@components/site/SiteFooter";

// Felles ramme for de offentlige sidene. /connect har sin egen layout.
const SiteLayout = ({ children }) => (
  <>
    <a href="#innhold" className="skip-link">
      Hopp til innhold
    </a>
    <MainNav />
    <main id="innhold" className="home-app">
      {children}
    </main>
    <SiteFooter />
  </>
);

export default SiteLayout;
