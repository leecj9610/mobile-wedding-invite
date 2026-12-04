import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA-LGbLA6lPp9wKuNUBXuLrc2_KgOV_cMI",
  authDomain: "wedding-invite-5f11f.firebaseapp.com",
  projectId: "wedding-invite-5f11f",
  storageBucket: "wedding-invite-5f11f.firebasestorage.app",
  messagingSenderId: "997302216045",
  appId: "1:997302216045:web:4d3429e001be76de856664",
  measurementId: "G-H8ELLR1Q85"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);