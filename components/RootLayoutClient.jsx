'use client';
import MainNav from '@components/MainNav';
import SiteFooter from '@components/SiteFooter';
import { usePathname } from 'next/navigation';

const RootLayoutClient = ({ children }) => {
  const pathname = usePathname();
  const isConnect = pathname.startsWith('/connect');

  return (
    <>
      {!isConnect && <MainNav />}
      <main className={isConnect ? '' : 'home-app'}>{children}</main>
      {!isConnect && <SiteFooter />}
    </>
  );
};

export default RootLayoutClient;
