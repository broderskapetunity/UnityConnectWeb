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
    const fetchWhitelist = async () => {
      try {
        const response = await fetch("/api/whitelist");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (!result.emails || !Array.isArray(result.emails)) {
          throw new Error("Ugyldig API-respons: mangler `emails` eller feil datatype.");
        }

        setWhitelistedEmails(result.emails);
      } catch (error) {
        console.error("Failed to fetch whitelist emails:", error.message);
      }
    };

    fetchWhitelist();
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
      // Opprett Firebase Auth-bruker
      const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      const user = userCredential.user;

      // Verifiser token med backend
      const idToken = await user.getIdToken();
      try {
        await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken, emailIndex: whitelistedEmails.indexOf(normalizedEmail) }),
        });
      } catch (backendError) {
        console.log("Backend-verifisering feilet, men bruker er opprettet:", backendError);
      }

      // Logg ut brukeren etter registrering
      await auth.signOut();

      alert("Registrering vellykket! Du kan nå logge inn.");
      router.push("/connect/sign-in");
    } catch (error) {
      console.error("Feil ved registrering:", error.message);
      if (error.code === "auth/email-already-in-use") {
        setErrorMessage("Denne e-posten er allerede registrert. Prøv å logge inn i stedet.");
      } else if (error.code === "auth/weak-password") {
        setErrorMessage("Passordet er for svakt. Bruk minst 6 tegn.");
      } else if (error.code === "auth/invalid-email") {
        setErrorMessage("Ugyldig e-postadresse.");
      } else {
        setErrorMessage(`Feil ved registrering: ${error.message}`);
      }
    }

    setLoading(false);
  };


  return (
    <div className="login">
      <Image src="/assets/images/logo_black.png" alt="login image" className="login__img" width={1920} height={1080} />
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
          Har du allerede en konto? <Link href={`/connect/sign-in`}>Logg inn</Link>
        </p>
      </form>
    </div>
  );
};

export default SignUp;
