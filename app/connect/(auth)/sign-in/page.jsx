"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@utils/database"; // Firebase auth fra database.js
import Image from "next/image"; // For bilder i Next.js

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState(""); // Legger til useState for feilmeldinger
  const [resetMessage, setResetMessage] = useState(""); // Tilbakemelding for glemt passord
  const router = useRouter();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setResetMessage("");
  
    try {
      // Logg inn brukeren
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
  
      // Sjekk om e-posten er bekreftet
      if (!user.emailVerified) {
        setErrorMessage("E-posten din er ikke bekreftet. Vennligst sjekk innboksen din for en bekreftelseslenke.");
        
        // Logg ut brukeren umiddelbart
        await auth.signOut();
        setLoading(false);
        return;
      }
  
      // Redirect til forsiden eller annen side
      router.push("/connect");
    } catch (error) {
      console.error("Innlogging feilet:", error.message);
      setErrorMessage("Feil ved innlogging: " + error.message);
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
    if (!email) {
      setErrorMessage("Skriv inn e‑postadressen din først.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setResetMessage(
        "Hvis e‑posten finnes hos oss, er en lenke for å tilbakestille passord sendt. Sjekk innboksen din."
      );
    } catch (err) {
      console.error("Feil ved tilbakestilling av passord:", err);
      // Firebase feilmeldinger kan være tekniske; vis en generell melding
      setErrorMessage(
        "Kunne ikke sende tilbakestillings‑epost. Kontroller adressen og prøv igjen."
      );
    }
  };

  return (
    <div className="login">
      <Image src="/assets/images/logo_black.png" alt="login image" className="login__img" width={1920} height={1080} />

      <form onSubmit={handleSignIn} className="login__form">
        <h1 className="login__title">Logg inn</h1>

        <div className="login__content">
          <div className="login__box">
            <i className="bx bx-lock-alt login__icon"></i>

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
            <i className="ri-lock-2-line login__icon"></i>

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
              <i
                className={`ri-eye-off-line login__eye ${passwordVisible ? "ri-eye-line" : ""}`}
                onClick={togglePasswordVisibility}
              ></i>
            </div>
          </div>
        </div>

        {errorMessage && <p style={{ color: "red", textAlign: "center" }}>{errorMessage}</p>}
        {resetMessage && <p className="login__notice">{resetMessage}</p>}

        <div className="login__check">
          <div className="login__check-group">
            <input type="checkbox" className="login__check-input" />
            <label className="login__check-label">Husk meg</label>
          </div>

          <button type="button" onClick={handleForgotPassword} className="login__forgot">
            Glemt passord?
          </button>
        </div>

        <button type="submit" className="login__button" disabled={loading}>
          <p>{loading ? "Logger inn..." : "Logg inn"}</p>
        </button>

        <p className="login__register">
          Har du ikke en konto?
          <Link href={`/connect/sign-up`}>
            {" "}Registrer deg
          </Link>
        </p>
      </form>
    </div>
  );
};

export default SignIn;
