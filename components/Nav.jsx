"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { signOut as firebaseSignOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@utils/database";
import { collection, query, where, getDocs } from "firebase/firestore";
import { usePathname, useRouter } from "next/navigation";

const Nav = () => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setIsUserLoggedIn(true);
        let admin = u.email === "vetle0202@hotmail.no";
        try {
          const q = query(collection(db, "members"), where("mail", "==", u.email));
          const snap = await getDocs(q);
          if (!snap.empty) {
            admin = snap.docs[0].data().isAdmin === true || admin;
          }
        } catch (err) {
          console.error("Failed to fetch admin status:", err);
        }
        setIsAdmin(admin);
      } else {
        setIsUserLoggedIn(false);
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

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
      await firebaseSignOut(auth);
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
            aria-label="Brukerprofil"
            className="connect-nav__avatar"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Image
              src="/assets/icons/account.png"
              alt=""
              aria-hidden="true"
              width={38}
              height={38}
            />
          </button>

          <button
            type="button"
            aria-label="Åpne meny"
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
              <Link href="/" onClick={() => setMenuOpen(false)}>Tilbake til nettsiden</Link>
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
              Registrer
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Nav;
