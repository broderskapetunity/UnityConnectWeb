"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@utils/database";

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
      setErrorMessage("Passordene stemmer ikke overens.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Passordet må være minst 6 tegn.");
      setLoading(false);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!whitelistedEmails.includes(normalizedEmail)) {
      setErrorMessage(
        "E-posten er ikke godkjent for registrering. Kontakt styret hvis du mener dette er feil."
      );
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
      const idToken = await userCredential.user.getIdToken();

      try {
        await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idToken,
            emailIndex: whitelistedEmails.indexOf(normalizedEmail),
          }),
        });
      } catch {
        // Backend verification is non-blocking
      }

      await auth.signOut();
      setSuccessMessage("Registrering vellykket! Du blir sendt til innlogging.");
      setTimeout(() => router.push("/connect/sign-in"), 1200);
    } catch (error) {
      const messages = {
        "auth/email-already-in-use":
          "Denne e-posten er allerede registrert. Prøv å logge inn.",
        "auth/weak-password": "Passordet er for svakt. Bruk minst 6 tegn.",
        "auth/invalid-email": "Ugyldig e-postadresse.",
      };
      setErrorMessage(messages[error.code] || `Feil ved registrering: ${error.message}`);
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

        <h1>Registrer bruker</h1>
        <p className="auth-card__sub">
          Bruk e-posten du har oppgitt til styret. Bare godkjente e-poster kan
          registrere konto.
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
            {loading ? "Registrerer..." : "Registrer"}
          </button>
        </div>

        <p className="auth-card__alt">
          Har du allerede en konto? <Link href="/connect/sign-in">Logg inn</Link>
        </p>
      </form>
    </div>
  );
};

export default SignUp;
