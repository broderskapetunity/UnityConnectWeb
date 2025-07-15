import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import '@styles/navbar.css';
const MainNav = () => {
  const pathname = usePathname();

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
      <div className="nav-links">
        <Image
          src="/assets/images/logo_white.png"
          alt="Logo"
          width={50}
          height={50}
          className="logo"
        />
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={pathname === href ? 'active' : ''}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default MainNav;
