import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const form = document.getElementById("contactForm");
const statusMsg = document.getElementById("statusMessage");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = form["name"].value.trim();
  const email = form["email"].value.trim();
  const message = form["message"].value.trim();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    statusMsg.textContent = "Ingresa un correo válido 📧";
    statusMsg.style.color = "red";
    return;
  }

  if (!name || !email || !message) {
    statusMsg.textContent = "Completa todos los campos ❌";
    statusMsg.style.color = "red";
    return;
  }

  try {
    const now = new Date();

    // Guardar mensaje en Firestore con información extra
    await addDoc(collection(db, "contactMessages"), {
      name,
      email,
      message,
      from: "página pública",           // origen
      createdAt: serverTimestamp(),     // timestamp de Firebase
      createdAtReadable: now.toISOString(), // timestamp legible para análisis
    });

    statusMsg.textContent = "Mensaje enviado correctamente ✔️";
    statusMsg.style.color = "green";
    form.reset();

    setTimeout(() => { statusMsg.textContent = ""; }, 3000);

  } catch (error) {
    console.error(error);
    statusMsg.textContent = "Error al enviar mensaje ❌";
    statusMsg.style.color = "red";
  }
});
