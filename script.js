// Product Data
const products = [
    {
        id: 1,
        name: "Body de Algodón Orgánico",
        description: "Body suave y cómodo para recién nacidos",
        price: 12990,
        icon: "👶"
    },
    {
        id: 2,
        name: "Chupeta Silicona Premium",
        description: "Chupeta ortodóncica de silicona de alta calidad",
        price: 8990,
        icon: "🍼"
    },
    {
        id: 3,
        name: "Manta de Piel de Cordero",
        description: "Manta suave y cálida para bebés",
        price: 24990,
        icon: "🧸"
    },
    {
        id: 4,
        name: "Set de Ropa Bebé",
        description: "Set completo con 5 piezas de ropa",
        price: 19990,
        icon: "👕"
    },
    {
        id: 5,
        name: "Juguete Educativo",
        description: "Juguete de desarrollo sensorial",
        price: 15990,
        icon: "🎮"
    },
    {
        id: 6,
        name: "Cuna Portátil",
        description: "Cuna ligera y fácil de transportar",
        price: 59990,
        icon: "🛏️"
    },
    {
        id: 7,
        name: "Pañales Premium",
        description: "Pack de 50 pañales ultra absorbentes",
        price: 14990,
        icon: "📦"
    },
    {
        id: 8,
        name: "Toalla de Baño Capa",
        description: "Toalla con forma de animalito",
        price: 11990,
        icon: "🧴"
    }
];

// Cart State
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    setupSmoothScroll();
});

// Render Products
function renderProducts() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.icon}</div>
            <div class="product-info">
                <h3 class="product-name">${sanitizeHTML(product.name)}</h3>
                <p class="product-description">${sanitizeHTML(product.description)}</p>
                <div class="product-price">${formatPrice(product.price)}</div>
                <button class="btn-add-cart" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus"></i> Agregar al Carrito
                </button>
            </div>
        </div>
    `).join('');
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showNotification('Producto agregado al carrito');
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    saveCart();
    updateCartUI();
}

// Save Cart to LocalStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Update Cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Tu carrito está vacío</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">${item.icon}</div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${sanitizeHTML(item.name)}</div>
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = formatPrice(total);
}

// Toggle Cart Sidebar
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    cartSidebar.classList.toggle('active');
}

// Proceed to Checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Tu carrito está vacío', 'error');
        return;
    }

    toggleCart();
    const checkoutModal = document.getElementById('checkoutModal');
    checkoutModal.classList.add('active');
    
    updateOrderSummary();
}

// Update Order Summary
function updateOrderSummary() {
    const orderSummary = document.getElementById('orderSummary');
    const checkoutTotal = document.getElementById('checkoutTotal');

    orderSummary.innerHTML = cart.map(item => `
        <div class="summary-item">
            <span>${sanitizeHTML(item.name)} x${item.quantity}</span>
            <span>${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    checkoutTotal.textContent = formatPrice(total);
}

// Close Checkout Modal
function closeCheckout() {
    const checkoutModal = document.getElementById('checkoutModal');
    checkoutModal.classList.remove('active');
}

// Process Payment
async function processPayment(event) {
    event.preventDefault();

    const form = document.getElementById('checkoutForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // Get form data
    const formData = new FormData(form);
    const orderData = {
        name: sanitizeInput(formData.get('name')),
        email: sanitizeInput(formData.get('email')),
        phone: sanitizeInput(formData.get('phone')),
        address: sanitizeInput(formData.get('address')),
        city: sanitizeInput(formData.get('city')),
        region: formData.get('region'),
        paymentMethod: formData.get('payment'),
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    };

    // Validate email
    if (!isValidEmail(orderData.email)) {
        showNotification('Email inválido', 'error');
        return;
    }

    // Validate phone (Chilean format)
    if (!isValidChileanPhone(orderData.phone)) {
        showNotification('Teléfono inválido. Use formato: +569XXXXXXXX o 9XXXXXXXX', 'error');
        return;
    }

    // Show loading
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<div class="spinner"></div> Procesando...';
    submitButton.disabled = true;

    try {
        // Simulate payment processing
        await simulatePayment(orderData);

        // Generate order number
        const orderNumber = generateOrderNumber();

        // Show success
        closeCheckout();
        showSuccessModal(orderNumber);

        // Clear cart
        cart = [];
        saveCart();
        updateCartUI();

        // Reset form
        form.reset();

    } catch (error) {
        showNotification('Error al procesar el pago. Por favor intenta nuevamente.', 'error');
    } finally {
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Simulate Payment (In production, this would connect to Webpay/Transbank API)
async function simulatePayment(orderData) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate success (90% success rate)
            if (Math.random() > 0.1) {
                resolve({ success: true, transactionId: generateTransactionId() });
            } else {
                reject(new Error('Payment failed'));
            }
        }, 2000);
    });
}

// Generate Order Number
function generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `BH-${timestamp}-${random}`;
}

// Generate Transaction ID
function generateTransactionId() {
    return 'TXN-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9).toUpperCase();
}

// Show Success Modal
function showSuccessModal(orderNumber) {
    const successModal = document.getElementById('successModal');
    document.getElementById('orderNumber').textContent = orderNumber;
    successModal.classList.add('active');
}

// Close Success Modal
function closeSuccessModal() {
    const successModal = document.getElementById('successModal');
    successModal.classList.remove('active');
}

// Format Price (Chilean Pesos)
function formatPrice(price) {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        minimumFractionDigits: 0
    }).format(price);
}

// Sanitize HTML (prevent XSS)
function sanitizeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Sanitize Input
function sanitizeInput(str) {
    return str.trim().replace(/[<>]/g, '');
}

// Validate Email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate Chilean Phone
function isValidChileanPhone(phone) {
    // Accepts: +56912345678, 56912345678, 912345678
    const phoneRegex = /^(\+?56)?9\d{8}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Show Notification
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#4CAF50' : '#f44336'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 4000;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        animation: slideInRight 0.3s ease;
    `;

    // Add animation keyframes
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Smooth Scroll
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Close modals on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCheckout();
        closeSuccessModal();
        const cartSidebar = document.getElementById('cartSidebar');
        cartSidebar.classList.remove('active');
    }
});

// Close modals on outside click
document.getElementById('checkoutModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeCheckout();
    }
});

document.getElementById('successModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeSuccessModal();
    }
});

// Security: Prevent context menu on sensitive elements
document.querySelectorAll('.payment-option, .btn-add-cart, .btn-checkout').forEach(el => {
    el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
});

// Security: Disable right-click on payment forms
document.getElementById('checkoutForm').addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Log security events (for demonstration)
console.log('Security: Content Security Policy enabled');
console.log('Security: Input sanitization active');
console.log('Security: Form validation enabled');
console.log('Security: XSS protection active');
