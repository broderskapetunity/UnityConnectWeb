"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@lib/client/useAuth";
import Feed from "@components/connect/Feed";

const ConnectPage = () => {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/connect/sign-in");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="connect-empty">
        <span
          role="status"
          aria-label="Laster inn"
          className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin"
        />
      </div>
    );
  }

  return (
    <>
      <header className="connect-hero">
        <span className="connect-hero__eyebrow">Medlemskatalog</span>
        <h1>Finn medlemmer og ta kontakt</h1>
        <p>
          Søk blant aktive medlemmer og alumni. Filtrer på ferdigheter,
          studieretning eller årskull for å finne den du leter etter.
        </p>
      </header>
      <Feed />
    </>
  );
};

export default ConnectPage;
