"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@utils/database";
import Image from "next/image";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const router = useRouter();

  const getReadableError = (error) => {
    switch (error.code) {
      case "auth/invalid-email":
        return "Ugyldig e-postadresse.";
      case "auth/user-disabled":
        return "Denne brukeren er deaktivert. Kontakt en admin.";
      case "auth/user-not-found":
        return "Ingen bruker funnet med denne e-posten.";
      case "auth/wrong-password":
        return "Feil passord. Prøv igjen eller bruk \"Glemt passord\".";
      case "auth/invalid-credential":
        return "Feil e-post eller passord.";
      case "auth/too-many-requests":
        return "For mange forsøk. Vent litt før du prøver igjen.";
      default:
        return "Noe gikk galt ved innlogging. Prøv igjen.";
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setResetMessage("");

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/connect");
    } catch (error) {
      console.error("Innlogging feilet:", error.code);
      setErrorMessage(getReadableError(error));
    }

    setLoading(false);
  };

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setResetMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Skriv inn e-postadressen din først i feltet over.");
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setResetMessage(
        "En lenke for å tilbakestille passord er sendt til " + trimmedEmail + ". Sjekk innboksen din (og spam-mappen)."
      );
    } catch (err) {
      console.error("Feil ved tilbakestilling:", err.code);
      switch (err.code) {
        case "auth/user-not-found":
          // Ikke avslør om brukeren finnes
          setResetMessage(
            "Hvis e-posten finnes i systemet, er en tilbakestillingslenke sendt. Sjekk innboksen din."
          );
          break;
        case "auth/invalid-email":
          setErrorMessage("Ugyldig e-postadresse.");
          break;
        case "auth/too-many-requests":
          setErrorMessage("For mange forsøk. Vent litt før du prøver igjen.");
          break;
        default:
          setErrorMessage("Kunne ikke sende tilbakestillings-e-post. Prøv igjen senere.");
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="login">
      <Image src="/assets/images/logo_black.png" alt="login image" className="login__img" width={1920} height={1080} />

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
                id="login-pass"
                placeholder="Passord"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="login__eye"
                onClick={togglePasswordVisibility}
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
          <button
            type="button"
            onClick={handleForgotPassword}
            className="login__forgot"
            disabled={resetLoading}
          >
            {resetLoading ? "Sender..." : "Glemt passord?"}
          </button>
        </div>

        <button type="submit" className="login__button" disabled={loading}>
          <p>{loading ? "Logger inn..." : "Logg inn"}</p>
        </button>

        <p className="login__register">
          Har du ikke en konto?
          <Link href="/connect/sign-up"> Registrer deg</Link>
        </p>
      </form>
    </div>
  );
};

export default SignIn;
