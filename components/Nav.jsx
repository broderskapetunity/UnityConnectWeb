"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { signOut as firebaseSignOut, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@utils/database";
import { collection, query, where, getDocs } from "firebase/firestore";
import { usePathname } from "next/navigation";

const Nav = () => {
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const [toggleDropdown, setToggleDropdown] = useState(false);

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

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Sign out failed:", error);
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

      {/* Desktop */}
      <div className="xxl:flex hidden">
        {isUserLoggedIn ? (
          <div className="flex gap-3 md:gap-5">
            <Link href="/connect" className="outline_btn">Connect</Link>
            {isAdmin && (
              <Link href="/connect/admin" className="outline_btn">Admin</Link>
            )}
            <button type="button" onClick={handleSignOut} className="outline_btn">
              Logg ut
            </button>
            <Link href="/connect/profile">
              <Image
                src="/assets/icons/account.png"
                width={37}
                height={37}
                className="rounded-full"
                alt="Profil"
              />
            </Link>
          </div>
        ) : (
          <div className="flex gap-3">
            {pathname !== "/connect/sign-in" && (
              <Link href="/connect/sign-in" className="outline_btn">Logg inn</Link>
            )}
            {pathname !== "/connect/sign-up" && (
              <Link href="/connect/sign-up" className="outline_btn">Registrer Bruker</Link>
            )}
          </div>
        )}
      </div>

      {/* Mobile */}
      <div className="xxl:hidden flex relative">
        {isUserLoggedIn ? (
          <div className="flex">
            <Image
              src="/assets/icons/account.png"
              width={37}
              height={37}
              className="rounded-full cursor-pointer"
              alt="Profil"
              onClick={() => setToggleDropdown((prev) => !prev)}
            />
            {toggleDropdown && (
              <div className="dropdown">
                <Link href="/connect" className="mt-2 w-full black_btn" onClick={() => setToggleDropdown(false)}>
                  Connect
                </Link>
                {isAdmin && (
                  <Link href="/connect/admin" className="mt-5 w-full black_btn" onClick={() => setToggleDropdown(false)}>
                    Admin
                  </Link>
                )}
                <Link href="/connect/profile" className="mt-5 w-full black_btn" onClick={() => setToggleDropdown(false)}>
                  Profil
                </Link>
                <button
                  type="button"
                  onClick={() => { setToggleDropdown(false); handleSignOut(); }}
                  className="mt-5 w-full black_btn"
                >
                  Logg ut
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-3">
            {pathname !== "/connect/sign-in" && (
              <Link href="/connect/sign-in" className="outline_btn text-white border-white">Logg inn</Link>
            )}
            {pathname !== "/connect/sign-up" && (
              <Link href="/connect/sign-up" className="outline_btn text-white border-white">Registrer Bruker</Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Nav;
