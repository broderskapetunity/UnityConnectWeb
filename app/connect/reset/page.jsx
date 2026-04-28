"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@utils/supabase";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        if (!cancelled) setReady(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled && data?.session) setReady(true);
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
      setErrorMessage("Passordene stemmer ikke overens.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Passordet må være minst 6 tegn.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setErrorMessage(
        error.message ||
          "Kunne ikke oppdatere passord. Be om en ny lenke og prøv igjen."
      );
      setLoading(false);
      return;
    }

    await supabase.auth.signOut();
    setSuccessMessage("Passord oppdatert! Du blir sendt til innlogging.");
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
          Velg et nytt passord for kontoen din. Du blir logget inn på nytt
          etterpå.
        </p>

        <div className="auth-form">
          <div className="auth-field">
            <label htmlFor="password">Nytt passord</label>
            <input
              id="password"
              type="password"
              className="auth-input"
              placeholder="Minst 6 tegn"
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

          {!ready && (
            <p className="auth-message">
              Venter på gyldig tilbakestillings-lenke. Hvis ingenting skjer,
              åpne lenken fra e-posten på nytt.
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
