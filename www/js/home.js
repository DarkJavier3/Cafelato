import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// --- PRODUCTOS (solo 3 originales) ---
const products = [
    { id: 1, category: "espresso", name: "Espresso", description: "Fuerte e intenso", price: 45, image: "img/Espresso.jpg" },
    { id: 2, category: "latte",    name: "Latte",    description: "Suave y cremoso", price: 55, image: "img/Latte.jpeg" },
    { id: 3, category: "especial", name: "Capuchino",description: "Equilibrado y espumoso", price: 50, image: "img/Capuchino.jpeg" }
];

const loggedUser = JSON.parse(localStorage.getItem("loggedInUser"));
document.getElementById("userGreeting").textContent = "Hola, " + loggedUser.name + "!";


// --- CARRITO ---
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cartBadge").textContent = totalItems;
}

function showNotification(message) {
    const notification = document.getElementById("notification");
    const notificationText = document.getElementById("notificationText");
    notificationText.textContent = message;
    notification.classList.add("show");
    setTimeout(() => notification.classList.remove("show"), 2000);
}

window.addToCart = function(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) existingItem.quantity++;
    else cart.push({ ...product, quantity: 1 });
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartBadge();
    showNotification(`${product.name} agregado al carrito`);
};

// --- RENDER PRODUCTOS ---
function renderProducts(filter = "all") {
    const coffeeList = document.getElementById("coffeeList");

    const filtered = filter === "all" ? products : products.filter(p => p.category === filter);

    coffeeList.innerHTML = filtered.map(product => `
        <div class="coffee-card">
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/220x180?text=Café'">
            <div class="info">
                <div>
                    <h4>${product.name}</h4>
                    <p>${product.description}</p>
                    <div class="price">$${product.price} MXN</div>
                </div>
                <button class="add-to-cart-btn" onclick='addToCart(${JSON.stringify(product).replace(/'/g, "\\'")})'>
                    <span>🛒</span>
                    <span>Agregar</span>
                </button>
            </div>
        </div>
    `).join('');
}

// --- FILTROS ---
document.querySelectorAll(".filter-tab").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        const filter = btn.dataset.filter;
        renderProducts(filter);
    });
});

// --- EVENTOS ---
document.getElementById("cartIcon").addEventListener("click", () => window.location.href = "carrito.html");

document.getElementById("logoutBtn").addEventListener("click", async () => {
    const result = await Swal.fire({
        title: "¿Cerrar sesión?",
        text: "Se cerrará tu sesión actual.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#8B5E3C",
        cancelButtonColor: "#b5b5b5",
        confirmButtonText: "Sí, salir",
        cancelButtonText: "Cancelar"
    });

    if (result.isConfirmed) {
        localStorage.removeItem("loggedInUser");

        Swal.fire({
            icon: "success",
            title: "Sesión cerrada ☕",
            text: "Te esperamos pronto en Cafelato.",
            timer: 1500,
            showConfirmButton: false
        });

        setTimeout(() => window.location.href = "login.html", 1500);
    }
});

// --- CONTACTO ---
const form = document.getElementById("contactForm");
const statusMsg = document.getElementById("statusMessage");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form["name"].value.trim();
    const email = form["email"].value.trim();
    const message = form["message"].value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) { statusMsg.textContent = "Ingresa un correo válido 📧"; statusMsg.style.color="red"; return; }
    if (!name || !email || !message) { statusMsg.textContent = "Completa todos los campos ❌"; statusMsg.style.color="red"; return; }

    try {
        await addDoc(collection(db, "contactMessages"), { name, email, message, createdAt: serverTimestamp() });
        statusMsg.textContent = "Mensaje enviado correctamente ✔️"; statusMsg.style.color="green";
        form.reset();
        setTimeout(() => { statusMsg.textContent = ""; }, 3000);
    } catch (error) {
        console.error(error);
        statusMsg.textContent = "Error al enviar mensaje ❌"; statusMsg.style.color="red";
    }
});

// --- INICIALIZAR ---
renderProducts();
updateCartBadge();
