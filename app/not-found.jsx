import Link from "next/link";

const NotFound = () => (
  <section className="flex flex-col items-center justify-center min-h-[60vh] text-white text-center px-6">
    <h1 className="italic-serif text-7xl mb-4 gold-text">404</h1>
    <p className="text-lg text-white/65 mb-8">Siden du leter etter, finnes ikke.</p>
    <Link href="/" className="gold-btn">
      Tilbake til forsiden
    </Link>
  </section>
);

export default NotFound;
