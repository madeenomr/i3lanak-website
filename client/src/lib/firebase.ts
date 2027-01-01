import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

/**
 * Firebase browser configuration is public by design and is bundled into the
 * client. Firestore Security Rules are the authorization boundary. Never add a
 * service-account key, admin password, or other private credential here.
 */
const firebaseConfig = {
  apiKey: "AIzaSyCeDLCWTfQUVWnCwO3-YqgYjwfWghFA5H8",
  authDomain: "i3lanak-d7be1.firebaseapp.com",
  projectId: "i3lanak-d7be1",
  appId: "1:70062412491:web:59d6340d5e2c55f292414e",
  messagingSenderId: "70062412491",
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
