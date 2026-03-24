"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@utils/database";
import Image from "next/image";

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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
      setErrorMessage("E-posten er ikke på listen over godkjente e-poster.");
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      const idToken = await userCredential.user.getIdToken();

      try {
        await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken, emailIndex: whitelistedEmails.indexOf(normalizedEmail) }),
        });
      } catch {
        // Backend verification is non-blocking
      }

      await auth.signOut();
      alert("Registrering vellykket! Du kan nå logge inn.");
      router.push("/connect/sign-in");
    } catch (error) {
      const messages = {
        "auth/email-already-in-use": "Denne e-posten er allerede registrert. Prøv å logge inn.",
        "auth/weak-password": "Passordet er for svakt. Bruk minst 6 tegn.",
        "auth/invalid-email": "Ugyldig e-postadresse.",
      };
      setErrorMessage(messages[error.code] || `Feil ved registrering: ${error.message}`);
    }

    setLoading(false);
  };

  return (
    <div className="login">
      <Image src="/assets/images/logo_black.png" alt="Unity" className="login__img" width={1920} height={1080} />
      <form onSubmit={handleSignUp} className="login__form">
        <h1 className="login__title">Registrer ny bruker</h1>
        <div className="login__content">
          <div className="login__box">
            <input
              type="email"
              className="login__input"
              placeholder="E-post"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="login__box">
            <input
              type="password"
              className="login__input"
              placeholder="Passord"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="login__box">
            <input
              type="password"
              className="login__input"
              placeholder="Bekreft passord"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>
        {errorMessage && <p style={{ color: "red", textAlign: "center" }}>{errorMessage}</p>}
        <button type="submit" className="login__button" disabled={loading}>
          {loading ? "Registrerer..." : "Registrer"}
        </button>
        <p className="login__register">
          Har du allerede en konto? <Link href="/connect/sign-in">Logg inn</Link>
        </p>
      </form>
    </div>
  );
};

export default SignUp;
