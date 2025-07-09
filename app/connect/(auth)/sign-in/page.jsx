"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@utils/database"; // Firebase auth fra database.js
import Image from "next/image"; // For bilder i Next.js

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState(""); // Legger til useState for feilmeldinger
  const router = useRouter();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
  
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

        <div className="login__check">
          <div className="login__check-group">
            <input type="checkbox" className="login__check-input" />
            <label className="login__check-label">Husk meg</label>
          </div>

          <a href="#" className="login__forgot">
            Glemt passord?
          </a>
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
