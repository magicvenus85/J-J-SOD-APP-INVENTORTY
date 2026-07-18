import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyB_qFI0x_6LytubQZcidT5Btd_hU3sj5kw",
  authDomain: "jjsod-inventory.firebaseapp.com",
  projectId: "jjsod-inventory",
  storageBucket: "jjsod-inventory.firebasestorage.app",
  messagingSenderId: "320086865627",
  appId: "1:320086865627:web:eba6efcecea51962cd3efe",
  measurementId: "G-ZHPK630S3G",
};

const app = initializeApp(firebaseConfig);

// Base de datos
export const db = getFirestore(app);

// Autenticación
export const auth = getAuth(app);

// Analytics (solo si el navegador lo soporta)
isSupported().then((yes) => {
  if (yes) {
    getAnalytics(app);
  }
});

export default app;

console.log("Firebase inicializado", app);
