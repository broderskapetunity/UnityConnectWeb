"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@lib/client/supabase";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [linkError, setLinkError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    // Nye e-poster lenker hit med ?token_hash=…&type=recovery. Tokenet
    // verifiseres her i nettleseren, så lenken virker uansett hvilken enhet
    // e-posten åpnes på, og e-postskannere som «klikker» lenker uten å kjøre
    // JavaScript bruker den ikke opp.
    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get("token_hash");
    if (tokenHash && params.get("type") === "recovery") {
      supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" }).then(({ error }) => {
        if (cancelled) return;
        if (error) {
          setLinkError(
            "Lenken er utløpt eller allerede brukt. Be om en ny med «Glemt passord?» på innloggingssiden."
          );
        } else {
          setReady(true);
        }
        // Ikke la tokenet bli liggende i adresselinjen/historikken.
        window.history.replaceState(null, "", window.location.pathname);
      });
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        if (!cancelled) setReady(true);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!cancelled && data?.session) setReady(true);
      })
      .catch(() => {
        // Utdatert sesjon i nettleseren – siden venter uansett på
        // PASSWORD_RECOVERY-hendelsen fra lenken i e-posten.
      });

    return () => {
      cancelled = true;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passordene er ikke like.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Passordet må ha minst 8 tegn.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      console.error("Passordoppdatering feilet:", error);
      setErrorMessage(
        "Kunne ikke oppdatere passordet. Be om en ny lenke og prøv igjen."
      );
      setLoading(false);
      return;
    }

    await supabase.auth.signOut();
    setSuccessMessage("Passordet er oppdatert! Du blir sendt til innlogging.");
    setTimeout(() => router.push("/connect/sign-in"), 1200);
  };

  return (
    <div className="auth-shell">
      <form onSubmit={handleSubmit} className="auth-card">
        <div className="auth-card__brand">
          <Image
            src="/assets/images/logo_white.png"
            alt="Broderskapet Unity"
            width={64}
            height={64}
          />
          <span className="auth-card__eyebrow">Medlemsportal</span>
        </div>

        <h1>Sett nytt passord</h1>
        <p className="auth-card__sub">
          Velg et nytt passord for kontoen din. Etterpå må du logge inn på
          nytt.
        </p>

        <div className="auth-form">
          <div className="auth-field">
            <label htmlFor="password">Nytt passord</label>
            <input
              id="password"
              type="password"
              className="auth-input"
              placeholder="Minst 8 tegn"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              disabled={!ready}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="confirm">Bekreft passord</label>
            <input
              id="confirm"
              type="password"
              className="auth-input"
              placeholder="Skriv passord på nytt"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
              disabled={!ready}
            />
          </div>

          {linkError && <p className="auth-message error">{linkError}</p>}
          {!ready && !linkError && (
            <p className="auth-message">
              Sjekker lenken … Hvis ingenting skjer, åpne lenken fra e-posten
              på nytt eller be om en ny.
            </p>
          )}

          {errorMessage && <p className="auth-message error">{errorMessage}</p>}
          {successMessage && (
            <p className="auth-message success">{successMessage}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading || !ready}
          >
            {loading ? "Lagrer..." : "Lagre nytt passord"}
          </button>
        </div>

        <p className="auth-card__alt">
          <Link href="/connect/sign-in">Tilbake til innlogging</Link>
        </p>
      </form>
    </div>
  );
};

export default ResetPassword;
