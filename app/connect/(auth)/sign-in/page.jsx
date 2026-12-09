"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@lib/client/supabase";

const ERROR_MESSAGES = {
  invalid_credentials:
    "Feil e-post eller passord. Har du ikke logget inn siden våren 2026, må du lage et nytt passord med «Glemt passord?» først.",
  email_not_confirmed: "Du må bekrefte e-posten din først – sjekk innboksen din.",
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

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMessage(
        ERROR_MESSAGES[error.code] ||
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
          ? `${window.location.origin}/connect/reset`
          : undefined;
      await supabase.auth.resetPasswordForEmail(trimmedEmail, { redirectTo });
      // Samme melding uansett utfall, så vi ikke avslører hvilke
      // e-postadresser som er registrert.
      setResetMessage(
        "Hvis e-postadressen er registrert hos oss, har vi sendt deg en lenke for å tilbakestille passordet. Sjekk innboksen din."
      );
    } catch {
      setResetMessage(
        "Hvis e-postadressen er registrert hos oss, har vi sendt deg en lenke for å tilbakestille passordet. Sjekk innboksen din."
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
          Velkommen tilbake. Logg inn for å se medlemskatalogen og oppdatere
          profilen din.
        </p>

        <div className="auth-form">
          <div className="auth-field">
            <label htmlFor="email">E-post</label>
            <input
              id="email"
              type="email"
              className="auth-input"
              placeholder="navn@eksempel.no"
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
          Har du ikke konto?{" "}
          <Link href="/connect/sign-up">Registrer deg</Link>
        </p>
      </form>
    </div>
  );
};

export default SignIn;
