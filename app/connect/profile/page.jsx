"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@utils/database";
import { collection, query, where, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import Profile from "@components/Profile";

const ProfilePage = () => {
  const [userId, setUserId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/connect/sign-in");
        return;
      }
      try {
        const q = query(collection(db, "members"), where("mail", "==", user.email));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
          setErrorMessage(
            "Ingen medlemsprofil knyttet til e-posten. Kontakt en admin."
          );
          return;
        }
        setUserId(snapshot.docs[0].id);
      } catch (error) {
        setErrorMessage("Feil ved henting av brukerdata: " + error.message);
      }
    });
    return () => unsubscribe();
  }, [router]);

  if (errorMessage) {
    return <p className="connect-empty" style={{ color: "#fca5a5" }}>{errorMessage}</p>;
  }
  if (!userId) {
    return (
      <div className="connect-empty">
        <span className="inline-block w-8 h-8 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
      </div>
    );
  }

  return <Profile id={userId} />;
};

export default ProfilePage;
