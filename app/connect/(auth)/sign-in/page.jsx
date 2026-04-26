"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@utils/supabase";

const ERROR_MESSAGES = {
  invalid_credentials: "Feil e-post eller passord.",
  email_not_confirmed: "Bekreft e-posten din først.",
  too_many_requests: "For mange forsøk. Vent litt før du prøver igjen.",
};

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setResetMessage("");

    const trimmedEmail = email.trim();

    // 1. Prøv vanlig Supabase-innlogging
    let { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    // 2. Hvis det feiler med "invalid credentials", er det sannsynligvis en
    //    migrert bruker som fortsatt har placeholder-passordet i Supabase.
    //    Spør Firebase, og hvis det stemmer, oppdater Supabase-passordet.
    if (error && /invalid|credentials/i.test(error.message)) {
      try {
        const fbResp = await fetch("/api/auth/firebase-fallback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: trimmedEmail, password }),
        });

        if (fbResp.ok) {
          // Passordet er nå satt i Supabase. Logg inn på vanlig måte.
          ({ error } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          }));
        } else {
          const data = await fbResp.json().catch(() => ({}));
          setErrorMessage(data.error || "Feil e-post eller passord.");
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Firebase-fallback feilet:", err);
        // Fall through – original feil vises under
      }
    }

    if (error) {
      setErrorMessage(
        ERROR_MESSAGES[error.code] ||
          error.message ||
          "Noe gikk galt ved innlogging. Prøv igjen."
      );
      setLoading(false);
      return;
    }

    router.push("/connect");
  };

  const handleForgotPassword = async () => {
    setErrorMessage("");
    setResetMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Skriv inn e-postadressen din først.");
      return;
    }

    setResetLoading(true);
    try {
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/connect/sign-in`
          : undefined;
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        { redirectTo }
      );
      if (error) {
        setResetMessage(
          "Hvis e-posten finnes i systemet, er en tilbakestillingslenke sendt."
        );
      } else {
        setResetMessage(
          `En lenke for å tilbakestille passord er sendt til ${trimmedEmail}.`
        );
      }
    } catch {
      setResetMessage(
        "Hvis e-posten finnes i systemet, er en tilbakestillingslenke sendt."
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <form onSubmit={handleSignIn} className="auth-card">
        <div className="auth-card__brand">
          <Image
            src="/assets/images/logo_white.png"
            alt="Broderskapet Unity"
            width={64}
            height={64}
          />
          <span className="auth-card__eyebrow">Medlemsportal</span>
        </div>

        <h1>Logg inn</h1>
        <p className="auth-card__sub">
          Velkommen tilbake. Logg inn for å se medlemslisten og oppdatere profilen
          din.
        </p>

        <div className="auth-form">
          <div className="auth-field">
            <label htmlFor="email">E-post</label>
            <input
              id="email"
              type="email"
              className="auth-input"
              placeholder="navn@example.no"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Passord</label>
            <input
              id="password"
              type={passwordVisible ? "text" : "password"}
              className="auth-input"
              placeholder="Passord"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setPasswordVisible((v) => !v)}
              tabIndex={-1}
              aria-label={passwordVisible ? "Skjul passord" : "Vis passord"}
            >
              {passwordVisible ? "Skjul" : "Vis"}
            </button>
          </div>

          <div className="auth-actions">
            <button
              type="button"
              className="auth-link-btn"
              onClick={handleForgotPassword}
              disabled={resetLoading}
            >
              {resetLoading ? "Sender..." : "Glemt passord?"}
            </button>
          </div>

          {errorMessage && <p className="auth-message error">{errorMessage}</p>}
          {resetMessage && <p className="auth-message success">{resetMessage}</p>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Logger inn..." : "Logg inn"}
          </button>
        </div>

        <p className="auth-card__alt">
          Har du ikke en konto?{" "}
          <Link href="/connect/sign-up">Registrer deg</Link>
        </p>
      </form>
    </div>
  );
};

export default SignIn;
