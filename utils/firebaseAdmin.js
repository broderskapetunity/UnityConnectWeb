import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import firebaseSecrets from "../firebase-secrets.json"; // Firebase Admin nøkkel

let app;

if (!global.firebaseAdminApp) {
  app = initializeApp({
    credential: cert(firebaseSecrets),
  });
  global.firebaseAdminApp = app;
} else {
  app = global.firebaseAdminApp;
}

const db = getFirestore();
const auth = getAuth();

export { db, auth };
