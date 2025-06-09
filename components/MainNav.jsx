import Image from 'next/image';
import Link from 'next/link';
import '@styles/navbar.css';

const MainNav = () => (
  <nav className="navbar">
    <Image src="/assets/images/logo_white.png" alt="Logo" width={50} height={50} className="logo" />
    <div className="nav-links">
      <Link href="/">HJEM</Link>
      <Link href="/om-oss">OM OSS</Link>
      <Link href="/veldedighet">VELDEDIGHET</Link>
      <Link href="/medlemmer">MEDLEMMER</Link>
      <Link href="/infovors">INFOVORS</Link>
      <Link href="/soknad">SØKNAD</Link>
      <Link href="/connect">Connect</Link>
    </div>
  </nav>
);

export default MainNav;
