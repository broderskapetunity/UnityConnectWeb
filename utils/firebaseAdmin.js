import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }

  const secretsPath = path.resolve(process.cwd(), "firebase-secrets.json");
  if (fs.existsSync(secretsPath)) {
    return JSON.parse(fs.readFileSync(secretsPath, "utf-8"));
  }

  throw new Error(
    "Firebase Admin er ikke initialisert: mangler FIREBASE_SERVICE_ACCOUNT eller firebase-secrets.json."
  );
}

function ensureAdminApp() {
  if (getApps().length > 0) {
    return;
  }

  const serviceAccount = loadServiceAccount();
  initializeApp({ credential: cert(serviceAccount) });
}

export function getAdminAuth() {
  ensureAdminApp();
  return getAuth();
}

export function getAdminDb() {
  ensureAdminApp();
  return getFirestore();
}
