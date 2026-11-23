'use client';
import MainNav from '@components/MainNav';
import SiteFooter from '@components/SiteFooter';
import { usePathname } from 'next/navigation';

const RootLayoutClient = ({ children }) => {
  const pathname = usePathname();
  const isConnect = pathname.startsWith('/connect');

  // /connect har sin egen layout med nav, <main> og footer.
  if (isConnect) return children;

  return (
    <>
      <a href="#innhold" className="skip-link">Hopp til innhold</a>
      <MainNav />
      <main id="innhold" className="home-app">{children}</main>
      <SiteFooter />
    </>
  );
};

export default RootLayoutClient;
