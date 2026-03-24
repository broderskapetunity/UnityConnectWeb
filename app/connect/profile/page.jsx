"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@utils/database";
import { collection, query, where, getDocs } from "firebase/firestore";
import Profile from "@components/Profile";

const ProfilePage = () => {
  const [userId, setUserId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchUserIdByEmail = async () => {
      const user = auth.currentUser;
      if (!user) {
        setErrorMessage("Ingen bruker er pålogget.");
        router.push("/connect/sign-in");
        return;
      }

      try {
        const q = query(collection(db, "members"), where("mail", "==", user.email));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
          setErrorMessage("Ingen bruker funnet med denne e-posten.");
          return;
        }
        setUserId(snapshot.docs[0].id);
      } catch (error) {
        setErrorMessage("Feil ved henting av brukerdata: " + error.message);
      }
    };

    fetchUserIdByEmail();
  }, [router]);

  if (errorMessage) return <p className="text-red-600 text-center">{errorMessage}</p>;
  if (!userId) return <p className="desc text-center">Henter brukerdata...</p>;

  return <Profile id={userId} />;
};

export default ProfilePage;
