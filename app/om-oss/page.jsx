import Image from "next/image";
import "@styles/about.css";

const Page = () => (
  <div className="hero-about">
    <Image
      src="/assets/images/backgroundimg_frontpage.avif"
      alt="Bakgrunn"
      fill
      className="background-image"
      priority
    />
    <div className="content">
      <div>
        <h2>Vår historie</h2>
        <p>
          {/* TODO: Erstatt denne plasserholderteksten med den fulle teksten fra
              https://www.broderskapetunity.no/om-oss når den er tilgjengelig. */}
          Broderskapet Unity ble etablert i 2018 av en vennegjeng med et felles
          ønske om å bidra til et bedre studentmiljø. Gjennom sosialt
          samhold, dugnadsånd og raushet har vi vokst til et brorskap som binder
          sammen nye og gamle studenter i byen.
        </p>
      </div>
      <div>
        <h2>Resultatet</h2>
        <p>
          {/* TODO: Erstatt denne plasserholderteksten med den fulle teksten fra
              https://www.broderskapetunity.no/om-oss når den er tilgjengelig. */}
          I dag teller vi over 40 medlemmer og samler årlig inn midler som går
          til lokale veldedige formål. Sammen skaper vi minner, støtter
          hverandre og viser at fellesskap kan gjøre en forskjell.
        </p>
      </div>
    </div>
  </div>
);

export default Page;
