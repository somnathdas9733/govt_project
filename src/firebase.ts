import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCEu1_5X0oF1AtUInmJ_UucqNUnCDs1Ntc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "project-84c62.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "project-84c62",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "project-84c62.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1026706647403",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1026706647403:web:11ac0a11b6161a6034842e",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-G4S3YZKX3W",
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firestore = getFirestore(firebaseApp);

if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) getAnalytics(firebaseApp);
  }).catch(() => {
    // Analytics is optional and should not prevent auth or submissions.
  });
}
