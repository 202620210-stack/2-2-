import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInAnonymously } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCR7JFnm_n0AVbATGj4FW8K-5OVle3WzZY",
  authDomain: "gen-lang-client-0054352419.firebaseapp.com",
  projectId: "gen-lang-client-0054352419",
  storageBucket: "gen-lang-client-0054352419.firebasestorage.app",
  messagingSenderId: "233425001143",
  appId: "1:233425001143:web:d0727891f1b761bdddcb32"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Custom-named Firestore DB required for this applet environment
export const db = getFirestore(app, "ai-studio-a661f51d-6b47-4ce9-9daf-f08296eb7793");
