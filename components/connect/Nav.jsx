"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@lib/client/supabase";
import { useAuth } from "@lib/client/useAuth";

const Nav = () => {
  const { user, member, isAdmin } = useAuth();
  const isUserLoggedIn = !!user;
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      router.push("/connect/sign-in");
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  const navLink = (href, label) => (
    <Link
      key={href}
      href={href}
      className={`connect-nav__link ${pathname === href ? "active" : ""}`}
      onClick={() => setMenuOpen(false)}
    >
      {label}
    </Link>
  );

  return (
    <nav className="connect-nav">
      <Link href={isUserLoggedIn ? "/connect" : "/"} className="connect-nav__brand">
        <Image
          src="/assets/images/logo_white.png"
          alt="Unity Connect"
          width={40}
          height={40}
        />
        <span className="connect-nav__brand-text">
          Unity Connect
          <small>Medlemsportal</small>
        </span>
      </Link>

      {isUserLoggedIn ? (
        <div className="connect-nav__links" ref={dropdownRef}>
          <div className="connect-nav__links" style={{ position: "relative" }}>
            <Link
              href="/"
              className="connect-nav__link connect-nav__link--home"
            >
              ← Forsiden
            </Link>
            {navLink("/connect", "Medlemmer")}
            {navLink("/connect/profile", "Min profil")}
            {isAdmin && navLink("/connect/admin", "Admin")}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Lukk brukermeny" : "Åpne brukermeny"}
            aria-expanded={menuOpen}
            className="connect-nav__avatar"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Image
              src={member?.photoUrl || "/assets/icons/account.png"}
              unoptimized
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
              style={{ borderRadius: "50%", objectFit: "cover" }}
            />
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Lukk meny" : "Åpne meny"}
            aria-expanded={menuOpen}
            className="connect-nav__menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Image
              src={menuOpen ? "/assets/icons/X-white.svg" : "/assets/icons/menu-white.svg"}
              alt=""
              aria-hidden="true"
              width={20}
              height={20}
            />
          </button>

          {menuOpen && (
            <div className="connect-nav__dropdown">
              <Link href="/connect" onClick={() => setMenuOpen(false)}>Medlemmer</Link>
              <Link href="/connect/profile" onClick={() => setMenuOpen(false)}>Min profil</Link>
              <Link href="/connect/edit-profile" onClick={() => setMenuOpen(false)}>Rediger profil</Link>
              {isAdmin && <Link href="/connect/admin" onClick={() => setMenuOpen(false)}>Admin</Link>}
              <hr />
              <Link href="/" onClick={() => setMenuOpen(false)}>Til forsiden</Link>
              <button type="button" onClick={handleSignOut}>Logg ut</button>
            </div>
          )}
        </div>
      ) : (
        <div className="connect-nav__links">
          <Link href="/" className="connect-nav__link connect-nav__link--home">
            ← Forsiden
          </Link>
          {pathname !== "/connect/sign-in" && (
            <Link href="/connect/sign-in" className="connect-nav__link">
              Logg inn
            </Link>
          )}
          {pathname !== "/connect/sign-up" && (
            <Link href="/connect/sign-up" className="connect-nav__link">
              Registrer deg
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Nav;
