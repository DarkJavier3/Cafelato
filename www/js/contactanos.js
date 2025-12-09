import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Inicializar Firestore
const db = getFirestore();

// Elementos del DOM
const userGreeting = document.getElementById("userGreeting");
const logoutBtn = document.getElementById("logoutBtn");
const form = document.getElementById("contactForm");
const statusMsg = document.getElementById("statusMessage");
const resetPasswordBtn = document.getElementById("resetPasswordBtn");

// ---- Autenticación ----
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    userGreeting.textContent = `Hola, ${user.email}`;
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});

// ---- Enviar mensaje ----
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = form["name"].value.trim();
  const email = form["email"].value.trim();
  const message = form["message"].value.trim();

  if (!name || !email || !message) {
    statusMsg.textContent = "Por favor completa todos los campos ❌";
    statusMsg.style.color = "red";
    return;
  }

  try {
    await addDoc(collection(db, "contactMessages"), {
      name,
      email,
      message,
      createdAt: serverTimestamp()
    });

    statusMsg.textContent = "Mensaje enviado correctamente ✔️";
    statusMsg.style.color = "green";

    setTimeout(() => {
      statusMsg.textContent = "";
    }, 3000);

    form.reset();
  } catch (error) {
    console.error(error);
    statusMsg.textContent = "Error al enviar mensaje ❌";
    statusMsg.style.color = "red";
  }
});

// ---- Restablecer contraseña ----
resetPasswordBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (user && user.email) {
    try {
      await sendPasswordResetEmail(auth, user.email);
      alert("Correo de restablecimiento de contraseña enviado ✅");
    } catch (error) {
      console.error(error);
      alert("Error al enviar correo de restablecimiento: " + error.message);
    }
  } else {
    alert("No hay usuario conectado para restablecer contraseña ❌");
  }
});

