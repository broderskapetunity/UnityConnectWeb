"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@lib/client/supabase";

const MIN_PASSWORD = 8;

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passordene er ikke like.");
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setErrorMessage(`Passordet må ha minst ${MIN_PASSWORD} tegn.`);
      return;
    }

    setLoading(true);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const resp = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorMessage(data.error || "Noe gikk galt ved registreringen. Prøv igjen.");
        setLoading(false);
        return;
      }

      setSuccessMessage("Kontoen er opprettet. Logger deg inn …");
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      router.push(error ? "/connect/sign-in" : "/connect/edit-profile");
    } catch (error) {
      console.error("Registrering feilet:", error);
      setErrorMessage("Noe gikk galt ved registreringen. Prøv igjen.");
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <form onSubmit={handleSignUp} className="auth-card">
        <div className="auth-card__brand">
          <Image
            src="/assets/images/logo_white.png"
            alt="Broderskapet Unity"
            width={64}
            height={64}
          />
          <span className="auth-card__eyebrow">Medlemsportal</span>
        </div>

        <h1>Registrer deg</h1>
        <p className="auth-card__sub">
          Bruk e-postadressen du har oppgitt til styret. Det er bare godkjente
          adresser som kan opprette konto.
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
              type="password"
              className="auth-input"
              placeholder="Minst 8 tegn"
              minLength={MIN_PASSWORD}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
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
            />
          </div>

          {errorMessage && <p className="auth-message error">{errorMessage}</p>}
          {successMessage && (
            <p className="auth-message success">{successMessage}</p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Registrerer..." : "Registrer deg"}
          </button>
        </div>

        <p className="auth-card__alt">
          Har du allerede konto? <Link href="/connect/sign-in">Logg inn</Link>
        </p>
      </form>
    </div>
  );
};

export default SignUp;
