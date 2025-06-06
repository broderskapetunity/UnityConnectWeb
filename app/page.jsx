import Image from "next/image";
import "@styles/frontpage.css";

const Home = () => (
  <div className="hero">
    <Image src="/assets/images/backgroundimg_frontpage.avif" alt="Forside" width={1920} height={600} style={{width: '100%', height: 'auto'}} />
    <div className="center-content">
      <Image
        src="/assets/images/SAV.avif"
        alt="Unity Logo"
        width={1920}
        height={600}
        style={{ width: '100%', height: 'auto' }}
      />
      <div className="slogan"></div>
    </div>
  </div>
);

export default Home;
