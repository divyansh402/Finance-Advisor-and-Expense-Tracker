// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBKy-mVkRDhyVZJ-xmemuTHDrDtCiEsZ-M",
  authDomain: "college-project-f4675.firebaseapp.com",
  databaseURL: "https://college-project-f4675-default-rtdb.firebaseio.com",
  projectId: "college-project-f4675",
  storageBucket: "college-project-f4675.firebasestorage.app",
  messagingSenderId: "29580201387",
  appId: "1:29580201387:web:8554db047d71186f2d56ee"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Realtime Database and get a reference to the service
export const database = getDatabase(app);

// Initialize Analytics
export const analytics = getAnalytics(app);

export default app;
