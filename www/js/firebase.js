// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBUFj5PbNDNHXtE5OkUESFfBz5_uGN-Uw4",
  authDomain: "cafelato-f53a9.firebaseapp.com",
  projectId: "cafelato-f53a9",
  storageBucket: "cafelato-f53a9.firebasestorage.app",
  messagingSenderId: "294443805451",
  appId: "1:294443805451:web:24e2648d44722019d1500e"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app); // ← Ojo aquí, debe recibir 'app'

// Exportar todo lo necesario
export { app, auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail };
