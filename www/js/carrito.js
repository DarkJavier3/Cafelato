// Cargar carrito del localStorage
let cartItems = JSON.parse(localStorage.getItem("cart")) || [];

// Estado de validación
let validationState = {
    cardNumber: false,
    cardExpiry: false,
    cardCVV: false,
    cardName: false
};

function renderCart() {
    const cartContent = document.getElementById('cartContent');
    
    if (cartItems.length === 0) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">☕</div>
                <h3>Tu carrito está vacío</h3>
                <p>Agrega algunos deliciosos cafés para continuar</p>
                <button id="backBtn" style="background: #6f4e37; border: none; margin-top: 15px; color: white; padding: 12px 24px; border-radius: 10px; cursor: pointer; font-weight: 600;">Ir a Comprar</button>
            </div>
        `;
        return;
    }

    let itemsHTML = '';
    cartItems.forEach(item => {
        itemsHTML += `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80?text=Café'">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p>${item.description}</p>
                    <div class="item-price">$${item.price} MXN</div>
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="remove-btn" data-id="${item.id}">Eliminar</button>
            </div>
        `;
    });

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax;

    cartContent.innerHTML = `
        ${itemsHTML}
        <div class="cart-summary">
            <div class="summary-row">
                <span>Subtotal:</span>
                <span>$${subtotal.toFixed(2)} MXN</span>
            </div>
            <div class="summary-row">
                <span>IVA (16%):</span>
                <span>$${tax.toFixed(2)} MXN</span>
            </div>
            <div class="summary-row total">
                <span>Total:</span>
                <span>$${total.toFixed(2)} MXN</span>
            </div>
            <button id="checkoutBtn">Proceder al Pago 💳</button>
        </div>
    `;

    attachEventListeners();
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cartItems));
}

function attachEventListeners() {
    document.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const item = cartItems.find(i => i.id === id);
            if (item) {
                item.quantity++;
                saveCart();
                renderCart();
            }
        });
    });

    document.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const item = cartItems.find(i => i.id === id);
            if (item && item.quantity > 1) {
                item.quantity--;
                saveCart();
                renderCart();
            }
        });
    });

document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);

        Swal.fire({
            title: "¿Eliminar producto?",
            text: "Este café será removido del carrito.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Eliminar",
            cancelButtonText: "Cancelar"
        }).then(result => {
            if (result.isConfirmed) {
                cartItems = cartItems.filter(i => i.id !== id);
                saveCart();
                renderCart();

                Swal.fire({
                    title: "Eliminado",
                    text: "El producto fue eliminado.",
                    icon: "success",
                    timer: 1200,
                    showConfirmButton: false
                });
            }
        });
    });
});


    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openPaymentModal);
    }
}

// ==================== VALIDACIONES DE TARJETA ====================

// Algoritmo de Luhn para validar número de tarjeta
function luhnCheck(cardNumber) {
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

// Detectar tipo de tarjeta
function detectCardType(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(cleaned)) return 'visa';
    if (/^5[1-5]/.test(cleaned)) return 'mastercard';
    if (/^3[47]/.test(cleaned)) return 'amex';
    
    return 'unknown';
}

// Validar número de tarjeta
function validateCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    const cardType = detectCardType(cleaned);
    
    // Visa y Mastercard: 16 dígitos, Amex: 15 dígitos
    const validLength = cardType === 'amex' ? 15 : 16;
    
    if (cleaned.length !== validLength) {
        return { valid: false, message: 'Longitud de tarjeta incorrecta' };
    }
    
    if (!/^\d+$/.test(cleaned)) {
        return { valid: false, message: 'Solo se permiten números' };
    }
    
    if (!luhnCheck(cleaned)) {
        return { valid: false, message: 'Número de tarjeta inválido' };
    }
    
    return { valid: true, message: '✓ Tarjeta válida', cardType };
}

// Validar fecha de expiración
function validateExpiry(expiry) {
    if (expiry.length !== 5) {
        return { valid: false, message: 'Formato: MM/AA' };
    }
    
    const [month, year] = expiry.split('/');
    const monthNum = parseInt(month);
    const yearNum = parseInt('20' + year);
    
    if (monthNum < 1 || monthNum > 12) {
        return { valid: false, message: 'Mes inválido (01-12)' };
    }
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
        return { valid: false, message: 'Tarjeta expirada' };
    }
    
    return { valid: true, message: '✓ Fecha válida' };
}

// Validar CVV
function validateCVV(cvv, cardType) {
    const expectedLength = cardType === 'amex' ? 4 : 3;
    
    if (cvv.length !== expectedLength) {
        return { valid: false, message: `CVV debe tener ${expectedLength} dígitos` };
    }
    
    if (!/^\d+$/.test(cvv)) {
        return { valid: false, message: 'Solo números permitidos' };
    }
    
    return { valid: true, message: '✓ CVV válido' };
}

// Validar nombre
function validateCardName(name) {
    if (name.length < 3) {
        return { valid: false, message: 'Nombre muy corto' };
    }
    
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name)) {
        return { valid: false, message: 'Solo letras y espacios' };
    }
    
    return { valid: true, message: '✓ Nombre válido' };
}

// Mostrar estado de validación
function showValidationState(inputId, validation) {
    const input = document.getElementById(inputId);
    const parent = input.parentElement;
    
    // Remover indicadores anteriores
    const oldIndicator = parent.querySelector('.validation-indicator');
    if (oldIndicator) oldIndicator.remove();
    
    // Crear nuevo indicador
    const indicator = document.createElement('div');
    indicator.className = 'validation-indicator';
    indicator.style.cssText = `
        font-size: 0.85rem;
        margin-top: 5px;
        font-weight: 600;
    `;
    
    if (validation.valid) {
        indicator.style.color = '#28a745';
        indicator.textContent = validation.message;
        input.style.borderColor = '#28a745';
    } else {
        indicator.style.color = '#dc3545';
        indicator.textContent = validation.message;
        input.style.borderColor = '#dc3545';
    }
    
    parent.appendChild(indicator);
    return validation.valid;
}

// ==================== EVENT LISTENERS DE VALIDACIÓN ====================

// Validación de número de tarjeta en tiempo real
document.addEventListener('DOMContentLoaded', () => {
    const cardNumberInput = document.getElementById('cardNumber');
    
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            // Solo permitir números y espacios
            let value = e.target.value.replace(/[^\d]/g, '');
            
            // Formatear con espacios cada 4 dígitos
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
            
            // Validar
            if (value.length >= 13) {
                const validation = validateCardNumber(formattedValue);
                validationState.cardNumber = showValidationState('cardNumber', validation);
                
                // Actualizar iconos de tarjetas
                updateCardIcons(validation.cardType);
            } else {
                validationState.cardNumber = false;
                e.target.style.borderColor = '#e0e0e0';
                const indicator = e.target.parentElement.querySelector('.validation-indicator');
                if (indicator) indicator.remove();
            }
        });
    }
    
    // Validación de fecha de expiración
    const cardExpiryInput = document.getElementById('cardExpiry');
    
    if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', function(e) {
            // Solo permitir números
            let value = e.target.value.replace(/\D/g, '');
            
            // Formatear MM/AA
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
            
            // Validar
            if (value.length === 5) {
                const validation = validateExpiry(value);
                validationState.cardExpiry = showValidationState('cardExpiry', validation);
            } else {
                validationState.cardExpiry = false;
                e.target.style.borderColor = '#e0e0e0';
                const indicator = e.target.parentElement.querySelector('.validation-indicator');
                if (indicator) indicator.remove();
            }
        });
    }
    
    // Validación de CVV
    const cardCVVInput = document.getElementById('cardCVV');
    
    if (cardCVVInput) {
        cardCVVInput.addEventListener('input', function(e) {
            // Solo permitir números
            e.target.value = e.target.value.replace(/\D/g, '');
            
            // Detectar tipo de tarjeta para validar CVV
            const cardNumber = document.getElementById('cardNumber').value;
            const cardType = detectCardType(cardNumber);
            
            // Validar
            if (e.target.value.length >= 3) {
                const validation = validateCVV(e.target.value, cardType);
                validationState.cardCVV = showValidationState('cardCVV', validation);
            } else {
                validationState.cardCVV = false;
                e.target.style.borderColor = '#e0e0e0';
                const indicator = e.target.parentElement.querySelector('.validation-indicator');
                if (indicator) indicator.remove();
            }
        });
    }
    
    // Validación de nombre
    const cardNameInput = document.getElementById('cardName');
    
    if (cardNameInput) {
        cardNameInput.addEventListener('input', function(e) {
            // Solo permitir letras, espacios y acentos
            e.target.value = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
            
            // Convertir a mayúsculas
            e.target.value = e.target.value.toUpperCase();
            
            // Validar
            if (e.target.value.length >= 3) {
                const validation = validateCardName(e.target.value);
                validationState.cardName = showValidationState('cardName', validation);
            } else {
                validationState.cardName = false;
                e.target.style.borderColor = '#e0e0e0';
                const indicator = e.target.parentElement.querySelector('.validation-indicator');
                if (indicator) indicator.remove();
            }
        });
    }
});

// Actualizar iconos de tarjetas según el tipo detectado
function updateCardIcons(cardType) {
    const cardBrands = document.querySelector('.card-brands');
    if (!cardBrands) return;
    
    const imgs = cardBrands.querySelectorAll('img');
    imgs.forEach(img => {
        img.style.opacity = '0.3';
    });
    
    if (cardType === 'visa') imgs[0].style.opacity = '1';
    if (cardType === 'mastercard') imgs[1].style.opacity = '1';
    if (cardType === 'amex') imgs[2].style.opacity = '1';
}

// ==================== MODAL DE PAGO ====================

function openPaymentModal() {
    const modal = document.getElementById('paymentModal');
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax;

    document.getElementById('modalSubtotal').textContent = `$${subtotal.toFixed(2)} MXN`;
    document.getElementById('modalTax').textContent = `$${tax.toFixed(2)} MXN`;
    document.getElementById('modalTotal').textContent = `$${total.toFixed(2)} MXN`;

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    
    // Resetear validaciones
    validationState = {
        cardNumber: false,
        cardExpiry: false,
        cardCVV: false,
        cardName: false
    };
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

// Cambiar método de pago
document.querySelectorAll('.payment-option-header').forEach(header => {
    header.addEventListener('click', function() {
        document.querySelectorAll('.payment-details').forEach(detail => {
            detail.classList.remove('active');
        });

        const paymentOption = this.closest('.payment-option');
        const details = paymentOption.querySelector('.payment-details');
        details.classList.add('active');

        const radio = this.querySelector('input[type="radio"]');
        radio.checked = true;
    });
});

document.querySelector('.close-modal')?.addEventListener('click', closePaymentModal);
document.getElementById('cancelPayment')?.addEventListener('click', closePaymentModal);

document.getElementById('paymentModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closePaymentModal();
    }
});

// Confirmar pago con validaciones completas
document.getElementById('confirmPayment')?.addEventListener('click', function() {
    const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');
    
    if (!selectedMethod) {
        alert('Por favor selecciona un método de pago');
        return;
    }

    // Validar según el método
if (selectedMethod.id === 'card') {
    // Verificar que todos los campos estén válidos
    if (!validationState.cardNumber) {
        Swal.fire({
            icon: 'error',
            title: 'Número de tarjeta inválido',
            text: 'Por favor ingresa un número de tarjeta válido.',
            confirmButtonText: 'Entendido'
        });
        document.getElementById('cardNumber').focus();
        return;
    }

    if (!validationState.cardExpiry) {
        Swal.fire({
            icon: 'error',
            title: 'Fecha de expiración inválida',
            text: 'Por favor revisa el formato MM/AA.',
            confirmButtonText: 'Ok'
        });
        document.getElementById('cardExpiry').focus();
        return;
    }

    if (!validationState.cardCVV) {
        Swal.fire({
            icon: 'error',
            title: 'CVV inválido',
            text: 'Debe contener 3 o 4 dígitos.',
            confirmButtonText: 'Entendido'
        });
        document.getElementById('cardCVV').focus();
        return;
    }

    if (!validationState.cardName) {
        Swal.fire({
            icon: 'error',
            title: 'Nombre del titular inválido',
            text: 'Ingresa el nombre tal como aparece en la tarjeta.',
            confirmButtonText: 'Ok'
        });
        document.getElementById('cardName').focus();
        return;
    }
}

    

    // Simular procesamiento
    const confirmBtn = document.getElementById('confirmPayment');
    confirmBtn.textContent = 'Procesando...';
    confirmBtn.disabled = true;

    setTimeout(() => {
        closePaymentModal();
        showConfirmationModal();
        
        cartItems = [];
        saveCart();
        
        confirmBtn.textContent = 'Confirmar Pago';
        confirmBtn.disabled = false;
    }, 2000);
});

// Modal de confirmación
function showConfirmationModal() {
    const orderNumber = Math.floor(Math.random() * 900000) + 100000;
    document.getElementById('orderNumber').textContent = orderNumber;
    
    const modal = document.getElementById('confirmationModal');
    modal.classList.add('show');
}

function closeConfirmationModal() {
    const modal = document.getElementById('confirmationModal');
    modal.classList.remove('show');
    window.location.href = 'home.html';
}

document.getElementById('closeConfirmation')?.addEventListener('click', closeConfirmationModal);

document.getElementById('confirmationModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeConfirmationModal();
    }
});

// Volver al home
document.addEventListener('click', (e) => {
    if (e.target.id === 'backBtn') {
        Swal.fire({
            title: "Regresando…",
            icon: "info",
            timer: 800,
            showConfirmButton: false
        });

        setTimeout(() => {
            window.location.href = 'home.html';
        }, 800);
    }
});


 //alertas 

 document.getElementById('clearCartBtn').addEventListener('click', () => {
    Swal.fire({
        title: "¿Vaciar carrito?",
        text: "Se eliminarán todos los productos.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, vaciar",
        cancelButtonText: "Cancelar"
    }).then(result => {
        if (result.isConfirmed) {
            cartItems = [];
            saveCart();
            renderCart();

            Swal.fire({
                title: "Carrito vacío",
                text: "Tu carrito ha sido limpiado.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false
            });
        }
    });
});

// Renderizar carrito inicial
renderCart();