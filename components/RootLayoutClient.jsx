'use client';
import MainNav from '@components/MainNav';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const RootLayoutClient = ({ children }) => {
  const pathname = usePathname();
  const isConnect = pathname.startsWith('/connect');
  const isWidePage = pathname === '/' || pathname === '/om-oss';
  const showNav = !isConnect;

  useEffect(() => {
    document.body.classList.toggle('connect-body', isConnect);
  }, [isConnect]);

  return (
    <>
      {showNav && <MainNav />}
      <main className={`app ${isWidePage ? 'home-app' : ''}`}>{children}</main>
    </>
  );
};

export default RootLayoutClient;
