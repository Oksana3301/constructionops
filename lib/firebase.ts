// Firebase configuration for BoardMate Construction Management Tools
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCg6k21hMhKVOcQxvWleS1GJ7ZX8IpTY30",
  authDomain: "kostmgmtophills.firebaseapp.com",
  projectId: "kostmgmtophills",
  storageBucket: "kostmgmtophills.firebasestorage.app",
  messagingSenderId: "80548672523",
  appId: "1:80548672523:web:243312c58c228f5a91030e",
  measurementId: "G-H7C3GHNYLX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics (only in browser environment)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;