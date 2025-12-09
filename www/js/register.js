import { auth, createUserWithEmailAndPassword } from "./firebase.js";
import { sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// NOTA: La lógica de protección de sesión está en SessionGuard.js

// ==================== FORMULARIO DE REGISTRO ====================
const form = document.getElementById("registerForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!name || !email || !password) {
      Swal.fire({
        icon: "error",
        title: "Campos incompletos ❌",
        text: "Por favor completa todos los campos",
        confirmButtonText: "Ok"
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "error",
        title: "Correo inválido 📧",
        text: "Por favor ingresa un correo válido",
        confirmButtonText: "Ok"
      });
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await sendEmailVerification(user);

      Swal.fire({
        icon: "success",
        title: "Registro exitoso ✅",
        text: "Revisa tu correo para verificar tu cuenta antes de iniciar sesión",
        confirmButtonText: "Ok"
      }).then(() => {
        window.location.replace("login.html");
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error al registrar ❌",
        text: error.message,
        confirmButtonText: "Ok"
      });
    }
  });
}