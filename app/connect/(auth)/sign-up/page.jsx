"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@utils/supabase";

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [whitelistedEmails, setWhitelistedEmails] = useState([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/whitelist")
      .then((res) => res.json())
      .then((data) => setWhitelistedEmails(data.emails || []))
      .catch((err) => console.error("Failed to fetch whitelist:", err));
  }, []);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passordene er ikke like.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Passordet må ha minst 6 tegn.");
      setLoading(false);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!whitelistedEmails.includes(normalizedEmail)) {
      setErrorMessage(
        "E-postadressen din er ikke godkjent for registrering. Ta kontakt med styret hvis du mener dette er feil."
      );
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
      });

      if (error) {
        const lower = error.message.toLowerCase();
        let msg = error.message;
        if (lower.includes("registered")) {
          msg = "Denne e-posten er allerede registrert. Prøv å logge inn.";
        } else if (lower.includes("password")) {
          msg = "Passordet er for svakt. Bruk minst 6 tegn.";
        } else if (lower.includes("invalid")) {
          msg = "Ugyldig e-postadresse.";
        }
        setErrorMessage(msg);
        setLoading(false);
        return;
      }

      // Knytt Supabase-bruker til medlemsdokument hvis tokenet er tilgjengelig
      const accessToken = data?.session?.access_token;
      if (accessToken) {
        try {
          await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accessToken }),
          });
        } catch {
          // Ikke-blokkerende
        }
      }

      // Sign out så brukeren bevisst logger inn etterpå (samme oppførsel som før)
      await supabase.auth.signOut();
      setSuccessMessage("Kontoen din er opprettet! Du blir sendt til innlogging.");
      setTimeout(() => router.push("/connect/sign-in"), 1200);
    } catch (error) {
      console.error("Registrering feilet:", error);
      setErrorMessage("Noe gikk galt ved registreringen. Prøv igjen.");
    }

    setLoading(false);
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
              placeholder="Minst 6 tegn"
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
