import Image from "next/image";
import Link from "next/link";
import "@styles/frontpage.css";

const Home = () => (
  <div className="hero">
    <nav className="navbar">
      <Image src="/assets/images/logo_black.png" alt="Logo" width={50} height={50} className="logo" />
      <div className="nav-links">
        <Link href="/">HJEM</Link>
        <Link href="/om-oss">OM OSS</Link>
        <Link href="/veldedighet">VELDEDIGHET</Link>
        <Link href="/medlemmer">MEDLEMMER</Link>
        <Link href="/infovors">INFOVORS</Link>
        <Link href="/soknad">SØKNAD</Link>
      </div>
    </nav>

    <div className="center-content">
      <Image src="/assets/images/SAV.avif" alt="Unity Logo" width={200} height={200} />
      <div className="slogan">
        <span>SAMHOLD</span>
        <span>AKADEMIA</span>
        <span>VELDEDIGHET</span>
      </div>
    </div>
  </div>
);

export default Home;
