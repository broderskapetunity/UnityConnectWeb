"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@utils/database";
import Feed from "@components/Feed";

const ConnectPage = () => {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAuthed(true);
      } else {
        router.push("/connect/sign-in");
      }
      setChecking(false);
    });
    return () => unsubscribe();
  }, [router]);

  if (checking) {
    return (
      <div className="connect-empty">
        <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
      </div>
    );
  }

  if (!authed) return null;

  return (
    <>
      <header className="connect-hero">
        <span className="connect-hero__eyebrow">Medlemskatalog</span>
        <h1>Finn og knytt deg til broderskapet</h1>
        <p>
          Søk gjennom aktive medlemmer og alumni. Filtrer på ferdigheter,
          studieretning eller årskull for å finne den du leter etter.
        </p>
      </header>
      <Feed />
    </>
  );
};

export default ConnectPage;
