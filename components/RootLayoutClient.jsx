'use client';
import MainNav from '@components/MainNav';
import SiteFooter from '@components/SiteFooter';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const RootLayoutClient = ({ children }) => {
  const pathname = usePathname();
  const isConnect = pathname.startsWith('/connect');
  const showNav = !isConnect;
  const showFooter = !isConnect;

  useEffect(() => {
    document.body.classList.toggle('connect-body', isConnect);
  }, [isConnect]);

  return (
    <>
      {showNav && <MainNav />}
      <main className={isConnect ? 'app' : 'home-app'}>{children}</main>
      {showFooter && <SiteFooter />}
    </>
  );
};

export default RootLayoutClient;
