// connection.js - Detectar conexión a internet
function showOfflineAlert() {
  let alert = document.getElementById("offlineAlert");

  if (!alert) {
    alert = document.createElement("div");
    alert.id = "offlineAlert";
    alert.innerHTML = `
      <span style="margin-right: 8px;">⚠️</span>
      Sin conexión a internet. Algunas funciones no estarán disponibles.
    `;
    alert.classList.add("offline-alert");
    document.body.appendChild(alert);
  }

  alert.style.display = "block";
}

function hideOfflineAlert() {
  const alert = document.getElementById("offlineAlert");
  if (alert) alert.style.display = "none";
}

// Detectar estado inicial
if (!navigator.onLine) {
  showOfflineAlert();
}

// Detectar cambios en tiempo real
window.addEventListener("offline", showOfflineAlert);
window.addEventListener("online", hideOfflineAlert);

// Cerrar alerta al hacer clic
document.addEventListener('click', function(e) {
  if (e.target.closest('.offline-alert')) {
    hideOfflineAlert();
  }
});