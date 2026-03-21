"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { signOut as firebaseSignOut } from "firebase/auth"; // Importer signOut fra Firebase
import { getAuth, onAuthStateChanged } from "firebase/auth"; // Legg til importen her
import { auth, db } from "@utils/database"; // Importer Firebase auth og db
import { collection, query, where, getDocs } from "firebase/firestore";
import { usePathname } from "next/navigation"; // For å få tilgang til den nåværende URL-en

const Nav = () => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false); // Initialiser brukerstatus
  const [user, setUser] = useState(null); // Lagre brukerens informasjon hvis logget inn
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname(); // Hent nåværende sti
  const [toggleDropdown, setToggleDropdown] = useState(false);

  // Sjekk brukerens autentiseringstilstand ved hver render
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setIsUserLoggedIn(true);
        setUser(u);
        let admin = u.email === "vetle0202@hotmail.no";
        try {
          const q = query(collection(db, "members"), where("mail", "==", u.email));
          const snap = await getDocs(q);
          if (!snap.empty) {
            admin = snap.docs[0].data().isAdmin === true || admin;
          }
        } catch (err) {
          console.error("Feil ved henting av adminstatus:", err);
        }
        setIsAdmin(admin);
      } else {
        setIsUserLoggedIn(false);
        setUser(null);
        setIsAdmin(false);
      }
    });

    // Rens opp når komponenten blir fjernet
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth); // Bruk Firebase signOut
      console.log("Bruker logget ut!");
    } catch (error) {
      console.error("Feil ved utlogging:", error);
    }
  };

  return (
    <nav className="w-full fixed top-0 left-0 right-0 bg-white border-b py-3 px-5 flex justify-between items-center z-50">
        <Link href="/" className="flex gap-2 flex-center">
        <Image
          src="/assets/images/logo_black.svg"
          alt="Unity Logo"
          width={30}
          height={30}
          className="object-contain"
        />
        <p className="logo_text">Unity Connect</p>
      </Link>

      {/* Desktop Navigasjon (1400px and up) */}
      <div className="xxl:flex hidden">
        {isUserLoggedIn ? (
          <div className="flex gap-3 md:gap-5">
            <Link href="/connect" className="outline_btn">
              Connect
            </Link>
            {isAdmin && (
                <Link href="/connect/admin" className="outline_btn">
                Admin
              </Link>
            )}
            <button type="button" onClick={handleSignOut} className="outline_btn">
              Logg ut
            </button>

              <Link href={`/connect/profile`}>
              <Image
                src={"/assets/icons/account.png"}
                width={37}
                height={37}
                className="rounded-full"
                alt="Profil"
              />
            </Link>
          </div>
        ) : (
          <>
              {/* Skjul "Logg inn"-knappen på /connect/sign-in siden */}
              {pathname !== "/connect/sign-in" && (
              <div className="flex gap-3 md:gap-5">
                  <Link href={`/connect/sign-in`}>
                  <button type="button" className="outline_btn">
                    Logg inn
                  </button>
                </Link>
              </div>
            )}
              {/* Skjul "Registrer bruker"-knappen på /connect/sign-up siden */}
              {pathname !== "/connect/sign-up" && (
              <div className="flex gap-3 md:gap-5">
                  <Link href={`/connect/sign-up`}>
                  <button type="button" className="outline_btn">
                    Registrer Bruker
                  </button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Navigation (below 1400px) */}
      <div className="xxl:hidden flex relative">
        {isUserLoggedIn ? (
          <div className="flex">
            <Image
              src={"/assets/icons/account.png"}
              width={37}
              height={37}
              className="rounded-full"
              alt="Profil"
              onClick={() => setToggleDropdown((prev) => !prev)}
            />

            {toggleDropdown && (
              <div className="dropdown">
                <Link
                  href="/connect"
                  className="mt-2 w-full black_btn"
                  onClick={() => setToggleDropdown(false)}
                >
                  Connect
                </Link>
                {isAdmin && (
                  <Link
                    href="/connect/admin"
                    className="mt-5 w-full black_btn"
                    onClick={() => setToggleDropdown(false)}
                  >
                    Admin
                  </Link>
                )}
                <Link
                  href="/connect/profile"
                  className="mt-5 w-full black_btn"
                  onClick={() => setToggleDropdown(false)}
                >
                  Profil
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setToggleDropdown(false);
                    handleSignOut(); // Bruk Firebase signOut
                  }}
                  className="mt-5 w-full black_btn"
                >
                  Logg ut
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Skjul "Logg inn"-knappen på /connect/sign-in siden */}
            {pathname !== "/connect/sign-in" && (
              <div className="flex gap-3 md:gap-5">
                <Link href={`/connect/sign-in`}>
                  <button type="button" className="outline_btn text-white border-white">
                    Logg inn
                  </button>
                </Link>
              </div>
            )}
            {/* Skjul "Registrer bruker"-knappen på /connect/sign-up siden */}
            {pathname !== "/connect/sign-up" && (
              <div className="flex gap-3 md:gap-5">
                <Link href={`/connect/sign-up`}>
                  <button type="button" className="outline_btn text-white border-white">
                    Registrer Bruker
                  </button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
};

export default Nav;
