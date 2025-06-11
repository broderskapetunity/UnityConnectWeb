import Image from "next/image";
import "@styles/aid.css";

const Page = () => (
  <section className="aid-page">
    <header className="aid-header">
      <h1>United Aid</h1>
      <Image src="/assets/images/FF_logo.avif" alt="Unity" width={80} height={80} />
    </header>
    <article className="aid-content">
      <p>
        {/* TODO: Insert the full text from the original site once available */}
        United Aid er Broderskapet Unity sitt veldedighetsinitiativ som jobber for
        å skape positive ringvirkninger utover studentforeningen. Dette er en
        midlertidig tekst ettersom vi ikke hadde tilgang til originalkilden.
      </p>
    </article>
    <div className="aid-logos">
      <Image src="/assets/images/UnitedAid_logo.avif" alt="United Aid" width={150} height={80} />
      <Image src="/assets/images/unicef_logo.avif" alt="UNICEF" width={150} height={80} />
    </div>
    <Image
      src="/assets/images/UnitedAid_background_img.avif"
      alt="United Aid bakgrunn"
      width={1920}
      height={300}
      className="aid-footer-img"
    />
  </section>
);

export default Page;
