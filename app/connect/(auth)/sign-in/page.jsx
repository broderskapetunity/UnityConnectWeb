"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@utils/database";

const ERROR_MESSAGES = {
  "auth/invalid-email": "Ugyldig e-postadresse.",
  "auth/user-disabled": "Denne brukeren er deaktivert. Kontakt en admin.",
  "auth/user-not-found": "Ingen bruker funnet med denne e-posten.",
  "auth/wrong-password": 'Feil passord. Prøv igjen eller bruk "Glemt passord".',
  "auth/invalid-credential": "Feil e-post eller passord.",
  "auth/too-many-requests": "For mange forsøk. Vent litt før du prøver igjen.",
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

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/connect");
    } catch (error) {
      setErrorMessage(
        ERROR_MESSAGES[error.code] || "Noe gikk galt ved innlogging. Prøv igjen."
      );
    }
    setLoading(false);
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
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetMessage(
        `En lenke for å tilbakestille passord er sendt til ${trimmedEmail}.`
      );
    } catch (err) {
      if (err.code === "auth/invalid-email") {
        setErrorMessage("Ugyldig e-postadresse.");
      } else if (err.code === "auth/too-many-requests") {
        setErrorMessage("For mange forsøk. Vent litt.");
      } else {
        setResetMessage(
          "Hvis e-posten finnes i systemet, er en tilbakestillingslenke sendt."
        );
      }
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
