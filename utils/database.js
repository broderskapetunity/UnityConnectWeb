// utils/database.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


// Firebase-konfigurasjon for klienten (fra .env-filen)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);  // Legg til Firestore-databasen

// Funksjon for å koble til databasen
export const connectToDatabase = async () => {
  try {
    // Vi kan gjøre en enkel test for å koble til Firebase
    console.log("Koblet til Firebase!");
    return db;  // Returner Firestore-databasen
  } catch (error) {
    console.error("Feil ved tilkobling til Firebase:", error);
    throw new Error("Kunne ikke koble til Firebase");
  }
};

export { auth, db };
