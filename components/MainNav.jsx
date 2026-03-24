import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import '@styles/navbar.css';

const MainNav = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: '/', label: 'HJEM' },
    { href: '/om-oss', label: 'OM OSS' },
    { href: '/veldedighet', label: 'VELDEDIGHET' },
    { href: '/medlemmer', label: 'MEDLEMMER' },
    { href: '/alumni', label: 'ALUMNI' },
    { href: '/infovors', label: 'INFOVORS' },
    { href: '/soknad', label: 'SØKNAD' },
    { href: '/connect', label: 'CONNECT' },
  ];

  return (
    <nav className="navbar">
      <Link href="/">
        <Image
          src="/assets/images/logo_white.png"
          alt="Broderskapet Unity logo – til forsiden"
          width={50}
          height={50}
          className="logo"
        />
      </Link>

      <button
        className="menu-button"
        aria-label="Åpne navigasjonsmeny"
        onClick={() => setMenuOpen((o) => !o)}
      >
        <Image
          src={menuOpen ? '/assets/icons/X-white.svg' : '/assets/icons/menu-white.svg'}
          alt=""
          aria-hidden="true"
          width={30}
          height={30}
        />
      </button>

      <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={pathname === href ? 'active' : ''}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default MainNav;
