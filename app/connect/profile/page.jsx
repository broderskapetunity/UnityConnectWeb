"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@utils/database";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@utils/database"; // Firebase Firestore-import
import Profile from "@components/Profile";

const ProfilePage = () => {
  const [userId, setUserId] = useState(null); // For å lagre brukerens Firestore-ID
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchUserIdByEmail = async () => {
      try {
        // Hent den påloggede brukeren fra Firebase Auth
        const user = auth.currentUser;

        if (!user) {
          setErrorMessage("Ingen bruker er pålogget. Du blir sendt til innloggingssiden.");
          router.push("/connect/sign-in");
          return;
        }

        // Opprett en spørring for å finne brukeren med denne e-posten
        const membersCollection = collection(db, "members");
        const q = query(membersCollection, where("mail", "==", user.email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setErrorMessage("Ingen bruker funnet med denne e-posten i Firestore.");
          return;
        }

        // Anta at det finnes én bruker per e-post
        const userDoc = querySnapshot.docs[0];
        setUserId(userDoc.id); // Sett Firestore-ID-en
      } catch (error) {
        setErrorMessage("Feil ved henting av brukerdata: " + error.message);
      }
    };

    fetchUserIdByEmail();
  }, [router]);

  return (
    <>
      {errorMessage ? (
        <p style={{ color: "red" }}>{errorMessage}</p>
      ) : userId ? (
        <Profile id={userId} />
      ) : (
        <p>Henter brukerdata...</p>
      )}
    </>
  );
};

export default ProfilePage;
