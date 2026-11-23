'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import '@styles/navbar.css';

const MainNav = () => {
  const pathname = usePathname();
  const [openOnPath, setOpenOnPath] = useState(null);
  const menuOpen = openOnPath === pathname;
  const setMenuOpen = (next) =>
    setOpenOnPath((current) => {
      const isOpen = current === pathname;
      const value = typeof next === 'function' ? next(isOpen) : next;
      return value ? pathname : null;
    });

  // Lukk menyen med Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === 'Escape' && setOpenOnPath(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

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
        aria-controls="main-nav-links"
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

      <div id="main-nav-links" className={`nav-links ${menuOpen ? 'open' : ''}`}>
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={pathname === href ? 'active' : ''}
            aria-current={pathname === href ? 'page' : undefined}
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
