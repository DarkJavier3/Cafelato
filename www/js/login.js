import { auth, signInWithEmailAndPassword, sendPasswordResetEmail } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase.js"; // <-- agregar esto

const form = document.getElementById("loginForm");
const forgotLink = document.getElementById("forgotPasswordLink");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = form["loginEmail"].value.trim();
  const password = form["loginPassword"].value.trim();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    Swal.fire({
      icon: "error",
      title: "Correo inválido 📧",
      text: "Por favor ingresa un correo válido.",
      confirmButtonText: "Entendido"
    });
    return;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    if (!user.emailVerified) {
      Swal.fire({
        icon: "warning",
        title: "Correo no verificado",
        text: "Debes verificar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada 📥",
        confirmButtonText: "Ok"
      });
      return;
    }

    // --- NUEVO CÓDIGO: recuperar nombre desde Firestore ---
    let displayName = email.split("@")[0]; // fallback por si no encuentra nombre
    try {
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        displayName = docSnap.data().name || displayName;
      }
    } catch (err) {
      console.warn("No se pudo recuperar el nombre:", err);
    }

    // Guardar sesión en localStorage
    localStorage.setItem("loggedInUser", JSON.stringify({
      uid: user.uid,
      email: user.email,
      name: displayName  // <-- aquí guardamos el nombre
    }));

    Swal.fire({
      icon: "success",
      title: "Inicio de sesión exitoso ☕",
      text: "Redirigiendo...",
      timer: 1800,
      showConfirmButton: false
    });

    setTimeout(() => {
      window.location.href = "home.html";
    }, 1800);

  } catch (error) {
    console.error(error);

    Swal.fire({
      icon: "error",
      title: "Error al iniciar sesión ❌",
      text: error.message,
      confirmButtonText: "Ok"
    });
  }
});

// Recuperar contraseña
forgotLink.addEventListener("click", async (e) => {
  e.preventDefault();

  // Form estilo SweetAlert
  const { value: email } = await Swal.fire({
    title: "Restablecer contraseña",
    input: "email",
    inputLabel: "Ingresa tu correo electrónico",
    inputPlaceholder: "correo@example.com",
    confirmButtonText: "Enviar",
    showCancelButton: true,
    cancelButtonText: "Cancelar"
  });

  if (!email) {
    Swal.fire({
      icon: "info",
      title: "Sin correo ingresado",
      text: "Debes escribir un correo para continuar.",
      confirmButtonText: "Ok"
    });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    Swal.fire({
      icon: "error",
      title: "Correo inválido 📧",
      text: "Por favor ingresa un correo válido.",
      confirmButtonText: "Entendido"
    });
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    Swal.fire({
      icon: "success",
      title: "Correo enviado 📩",
      text: "Si el correo está registrado, te llegará un mensaje con instrucciones.",
      confirmButtonText: "Perfecto"
    });

  } catch (error) {
    console.error(error);

    Swal.fire({
      icon: "error",
      title: "No se pudo enviar ❌",
      text: "Hubo un problema al enviar el correo de recuperación.",
      confirmButtonText: "Ok"
    });
  }
});
