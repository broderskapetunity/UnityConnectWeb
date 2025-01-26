"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { signOut as firebaseSignOut } from "firebase/auth"; // Importer signOut fra Firebase
import { getAuth, onAuthStateChanged } from "firebase/auth"; // Legg til importen her
import { auth } from "@utils/database"; // Importer Firebase auth fra database.js
import { usePathname } from "next/navigation"; // For å få tilgang til den nåværende URL-en

const Nav = () => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false); // Initialiser brukerstatus
  const [user, setUser] = useState(null); // Lagre brukerens informasjon hvis logget inn
  const pathname = usePathname(); // Hent nåværende sti
  const [toggleDropdown, setToggleDropdown] = useState(false);

  // Sjekk brukerens autentiseringstilstand ved hver render
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Hvis bruker er logget inn, sett brukerinfo og status
        setIsUserLoggedIn(true);
        setUser(user);
      } else {
        // Hvis ikke, sett brukerstatus til false
        setIsUserLoggedIn(false);
        setUser(null);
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
    <nav className="flex-between w-full mb-16 pt-3">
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

      {/* Desktop Navigasjon */}
      <div className="sm:flex hidden">
        {isUserLoggedIn ? (
          <div className="flex gap-3 md:gap-5">
            <button type="button" onClick={handleSignOut} className="outline_btn">
              Logg ut
            </button>

            <Link href={`/profile`}>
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
            {/* Skjul "Logg inn"-knappen på /sign-in siden */}
            {pathname !== "/sign-in" && (
              <div className="flex gap-3 md:gap-5">
                <Link href={`/sign-in`}>
                  <button type="button" className="outline_btn">
                    Logg inn
                  </button>
                </Link>
              </div>
            )}
            {/* Skjul "Registrer bruker"-knappen på /sign-up siden */}
            {pathname !== "/sign-up" && (
              <div className="flex gap-3 md:gap-5">
                <Link href={`/sign-up`}>
                  <button type="button" className="outline_btn">
                    Registrer Bruker
                  </button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Navigation */}
      <div className="sm:hidden flex relative">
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
                  href="/profile"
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
            {/* Skjul "Logg inn"-knappen på /sign-in siden */}
            {pathname !== "/sign-in" && (
              <div className="flex gap-3 md:gap-5">
                <Link href={`/sign-in`}>
                  <button type="button" className="outline_btn">
                    Logg inn
                  </button>
                </Link>
              </div>
            )}
            {/* Skjul "Registrer bruker"-knappen på /sign-up siden */}
            {pathname !== "/sign-up" && (
              <div className="flex gap-3 md:gap-5">
                <Link href={`/sign-up`}>
                  <button type="button" className="outline_btn">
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
