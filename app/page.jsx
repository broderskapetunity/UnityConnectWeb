import Image from "next/image";
import "@styles/frontpage.css";

const Home = () => (
  <div className="hero">
    <Image
      src="/assets/images/backgroundimg_frontpage.avif"
      alt="Forside"
      fill
      className="background-image"
      priority
    />
    <div className="center-content">
      <Image
        src="/assets/images/SAV.avif"
        alt="Unity Logo"
        fill
        className="overlay-image"
        priority
      />
      <div className="slogan"></div>
    </div>
  </div>
);

export default Home;
