import Link from "next/link";

const NotFound = () => (
  <section className="flex flex-col items-center justify-center min-h-[60vh] text-white text-center px-6">
    <h1 className="text-6xl font-bold mb-4">404</h1>
    <p className="text-lg text-gray-300 mb-8">Siden du leter etter finnes ikke.</p>
    <Link href="/" className="black_btn bg-white text-black hover:bg-gray-200">
      Tilbake til forsiden
    </Link>
  </section>
);

export default NotFound;
