import Link from "next/link";
import MainNav from "@components/site/MainNav";
import SiteFooter from "@components/site/SiteFooter";

export const metadata = { title: "Fant ikke siden" };

// Ukjente adresser havner her, utenfor (site)-layouten – derfor egen nav/footer.
const NotFound = () => (
  <>
    <MainNav />
    <main className="home-app">
      <section className="flex flex-col items-center justify-center min-h-[70vh] text-white text-center px-6 pt-24">
        <h1 className="font-serif-display text-6xl mb-4">404</h1>
        <p className="text-lg text-white/70 mb-8">Vi fant ikke siden du lette etter.</p>
        <Link href="/" className="gold-btn">
          Til forsiden
        </Link>
      </section>
    </main>
    <SiteFooter />
  </>
);

export default NotFound;
