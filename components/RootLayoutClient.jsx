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
      <MainNav />
      <main className="home-app">{children}</main>
      <SiteFooter />
    </>
  );
};

export default RootLayoutClient;
