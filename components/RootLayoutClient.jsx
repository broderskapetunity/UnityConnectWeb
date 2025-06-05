'use client';
import MainNav from '@components/MainNav';
import { usePathname } from 'next/navigation';

const RootLayoutClient = ({ children }) => {
  const pathname = usePathname();
  const showNav = !pathname.startsWith('/connect');
  return (
    <>
      <div className="main">
        <div className="gradient" />
      </div>
      {showNav && <MainNav />}
      <main className="app">{children}</main>
    </>
  );
};

export default RootLayoutClient;
