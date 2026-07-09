import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import '@styles/navbar.css';

const MainNav = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: '/', label: 'Hjem' },
    { href: '/om-oss', label: 'Om oss' },
    { href: '/veldedighet', label: 'Veldedighet' },
    { href: '/medlemmer', label: 'Medlemmer' },
    { href: '/alumni', label: 'Alumni' },
    { href: '/infovors', label: 'Infovors' },
    { href: '/soknad', label: 'Søknad' },
    { href: '/connect', label: 'Connect' },
  ];

  return (
    <nav className="navbar" aria-label="Hovedmeny">
      <Link href="/">
        <Image
          src="/assets/images/logo_white.png"
          alt="Broderskapet Unity – til forsiden"
          width={50}
          height={50}
          className="logo"
        />
      </Link>

      <button
        className="menu-button"
        aria-label={menuOpen ? 'Lukk navigasjonsmeny' : 'Åpne navigasjonsmeny'}
        aria-expanded={menuOpen}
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
