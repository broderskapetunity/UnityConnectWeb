"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@utils/database";
import Image from "next/image";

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
      setErrorMessage(ERROR_MESSAGES[error.code] || "Noe gikk galt ved innlogging. Prøv igjen.");
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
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
      setResetMessage(`En lenke for å tilbakestille passord er sendt til ${trimmedEmail}.`);
    } catch (err) {
      if (err.code === "auth/invalid-email") {
        setErrorMessage("Ugyldig e-postadresse.");
      } else if (err.code === "auth/too-many-requests") {
        setErrorMessage("For mange forsøk. Vent litt.");
      } else {
        setResetMessage("Hvis e-posten finnes i systemet, er en tilbakestillingslenke sendt.");
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="login">
      <Image src="/assets/images/logo_black.png" alt="Unity" className="login__img" width={1920} height={1080} />
      <form onSubmit={handleSignIn} className="login__form">
        <h1 className="login__title">Logg inn</h1>
        <div className="login__content">
          <div className="login__box">
            <div className="login__box-input">
              <input
                type="email"
                className="login__input"
                placeholder="E-post"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="login__box">
            <div className="login__box-input">
              <input
                type={passwordVisible ? "text" : "password"}
                className="login__input"
                placeholder="Passord"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="login__eye"
                onClick={() => setPasswordVisible((v) => !v)}
                tabIndex={-1}
              >
                {passwordVisible ? "Skjul" : "Vis"}
              </button>
            </div>
          </div>
        </div>

        {errorMessage && <p style={{ color: "#fca5a5", textAlign: "center", fontSize: "0.9rem" }}>{errorMessage}</p>}
        {resetMessage && <p className="login__notice">{resetMessage}</p>}

        <div className="login__check">
          <div />
          <button type="button" onClick={handleForgotPassword} className="login__forgot" disabled={resetLoading}>
            {resetLoading ? "Sender..." : "Glemt passord?"}
          </button>
        </div>

        <button type="submit" className="login__button" disabled={loading}>
          {loading ? "Logger inn..." : "Logg inn"}
        </button>

        <p className="login__register">
          Har du ikke en konto? <Link href="/connect/sign-up">Registrer deg</Link>
        </p>
      </form>
    </div>
  );
};

export default SignIn;
