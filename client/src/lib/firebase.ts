import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "@shared/firebase-public-config.json";

/**
 * Firebase browser configuration is public by design and is bundled into the
 * client. Firestore Security Rules are the authorization boundary. Never add a
 * service-account key, admin password, or other private credential here.
 */
export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
