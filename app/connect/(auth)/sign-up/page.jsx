"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@utils/database";
import Image from "next/image";
import { sendEmailVerification } from "firebase/auth";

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

        // Sikre at result.emails eksisterer og er en liste
        if (!result.emails || !Array.isArray(result.emails)) {
          throw new Error("Ugyldig API-respons: mangler `emails` eller feil datatype.");
        }

        // Oppdater whitelistedEmails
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
  
    if (!whitelistedEmails.includes(email)) {
      setErrorMessage("E-posten er ikke på listen over godkjente e-poster.");
      setLoading(false);
      return;
    }
  
    try {
      // Opprett brukeren
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
  
      // Send e-postbekreftelse
      await sendEmailVerification(user);
      alert("En e-post for bekreftelse er sendt. Vennligst bekreft e-posten din før innlogging.");
  
      // Hent ID-token for backend-registrering
      const idToken = await user.getIdToken();
  
      try {
        // Send brukerdata til backend
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ idToken, emailIndex: whitelistedEmails.indexOf(email) }),
        });
  
        if (!response.ok) {
          throw new Error("Kunne ikke lagre brukeren i backend.");
        }
  
        alert("Registrering vellykket! Du kan logge inn etter å ha bekreftet e-posten din.");
      } catch (backendError) {
        console.log("Email sendt til bruker")
      }
  
      // Logg ut brukeren etter registrering
      await auth.signOut();
  
      // Send brukeren til innloggingssiden
      router.push("/connect/sign-in");
    } catch (error) {
      console.error("Feil ved registrering:", error.message);
      setErrorMessage(`Feil ved registrering: ${error.message}`);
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
