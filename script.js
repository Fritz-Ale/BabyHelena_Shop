(() => {
    "use strict";

    const CART_STORAGE_KEY = "baby-helena-cart-v2";
    const LEGACY_CART_STORAGE_KEY = "cart";
    const PRODUCTS_STORAGE_KEY = "baby-helena-products-v1";
    const SITE_STORAGE_KEY = "baby-helena-site-v1";
    const ACCOUNTS_STORAGE_KEY = "baby-helena-accounts-v1";
    const SESSION_STORAGE_KEY = "baby-helena-session-v1";
    const ORDERS_STORAGE_KEY = "baby-helena-orders-v1";
    const ADMIN_EMAIL = "admin@babyhelena.cl";
    const ADMIN_PASSWORD = "AdminDemo2026!";
    const ORDER_STATUSES = [
        "Pedido recibido",
        "Preparando pedido",
        "En despacho",
        "Entregado",
        "Cancelado"
    ];

    const data = window.BHShopData || {};
    const defaultProducts = Array.isArray(data.products) ? cloneProducts(data.products) : [];
    const categories = Array.isArray(data.categories) ? data.categories : [];
    const regions = Array.isArray(data.regions) ? data.regions : [];
    const shipping = data.shipping || {};
    const checkoutConfig = data.checkout || { mode: "demo", backendEndpoint: "" };
    const defaultSiteContent = {
        heroEyebrow: "Catálogo estático de demostración",
        heroTitle: "Baby Helena Shop",
        heroText: "Explora productos referenciales para bebé, arma un carrito y prueba un checkout demo sin cargos reales.",
        heroImage: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1600&q=80",
        heroImageAlt: "Productos de bebé organizados sobre una superficie clara",
        aboutIntro: "Esta versión es una tienda estática de demostración para validar catálogo, carrito, accesibilidad y experiencia de compra.",
        aboutDetail: "No afirma certificaciones, pagos reales ni stock operativo. Para producción faltan datos comerciales oficiales, inventario real y backend de pagos.",
        contactLocation: "Santiago, Chile. Cobertura final por configurar.",
        contactEmail: "Correo oficial no configurado para esta demo.",
        contactPhone: "Teléfono oficial no configurado para esta demo.",
        footerText: "Catálogo demo para una tienda de productos de bebé.",
        ...(data.site || {})
    };
    const focusableSelector = [
        "a[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    let products = loadProducts();
    let productById = new Map();
    refreshProductIndex();

    const state = {
        cart: [],
        filters: {
            search: "",
            category: "all",
            delivery: "all",
            inStockOnly: true
        },
        siteContent: loadSiteContent(),
        accounts: loadAccounts(),
        currentSession: loadSession(),
        orders: loadOrders(),
        editingProductId: null,
        activeDialog: null,
        previousFocus: null,
        storageAvailable: true,
        storageWarningShown: false
    };

    const elements = {};

    document.addEventListener("DOMContentLoaded", init);

    function init() {
        cacheElements();
        state.currentSession = normalizeSession(state.currentSession);
        state.cart = loadCart();
        applySiteContent();
        populateCategoryFilter();
        populateRegionSelect();
        populateAdminCategoryOptions();
        populateAdminProductSelect();
        fillSiteContentForm();
        prepareNewProductForm();
        bindEvents();
        renderProducts();
        updateCartUI();
        renderAccountUI();
    }

    function cacheElements() {
        elements.body = document.body;
        elements.heroImage = document.getElementById("heroImage");
        elements.heroEyebrow = document.getElementById("heroEyebrow");
        elements.heroTitle = document.getElementById("heroTitle");
        elements.heroText = document.getElementById("heroText");
        elements.aboutIntro = document.getElementById("aboutIntro");
        elements.aboutDetail = document.getElementById("aboutDetail");
        elements.contactLocation = document.getElementById("contactLocation");
        elements.contactEmail = document.getElementById("contactEmail");
        elements.contactPhone = document.getElementById("contactPhone");
        elements.footerText = document.getElementById("footerText");
        elements.productsGrid = document.getElementById("productsGrid");
        elements.productsStatus = document.getElementById("productsStatus");
        elements.productFilters = document.getElementById("productFilters");
        elements.searchInput = document.getElementById("searchInput");
        elements.categoryFilter = document.getElementById("categoryFilter");
        elements.deliveryFilter = document.getElementById("deliveryFilter");
        elements.stockFilter = document.getElementById("stockFilter");
        elements.clearFilters = document.getElementById("clearFilters");
        elements.cartToggle = document.getElementById("cartToggle");
        elements.cartCount = document.getElementById("cartCount");
        elements.cartCountText = document.getElementById("cartCountText");
        elements.cartSidebar = document.getElementById("cartSidebar");
        elements.cartBackdrop = document.getElementById("cartBackdrop");
        elements.closeCart = document.getElementById("closeCart");
        elements.cartItems = document.getElementById("cartItems");
        elements.cartTotal = document.getElementById("cartTotal");
        elements.checkoutButton = document.getElementById("checkoutButton");
        elements.checkoutModal = document.getElementById("checkoutModal");
        elements.checkoutForm = document.getElementById("checkoutForm");
        elements.closeCheckout = document.getElementById("closeCheckout");
        elements.formError = document.getElementById("formError");
        elements.region = document.getElementById("region");
        elements.orderSummary = document.getElementById("orderSummary");
        elements.checkoutTotal = document.getElementById("checkoutTotal");
        elements.successModal = document.getElementById("successModal");
        elements.successMessage = document.getElementById("successMessage");
        elements.closeSuccess = document.getElementById("closeSuccess");
        elements.orderNumber = document.getElementById("orderNumber");
        elements.notificationRegion = document.getElementById("notificationRegion");
        elements.customerRegisterForm = document.getElementById("customerRegisterForm");
        elements.customerLoginForm = document.getElementById("customerLoginForm");
        elements.adminLoginForm = document.getElementById("adminLoginForm");
        elements.accountAccess = document.getElementById("accountAccess");
        elements.accountDashboard = document.getElementById("accountDashboard");
        elements.currentSessionTitle = document.getElementById("currentSessionTitle");
        elements.currentSessionMeta = document.getElementById("currentSessionMeta");
        elements.logoutButton = document.getElementById("logoutButton");
        elements.customerDashboard = document.getElementById("customerDashboard");
        elements.customerOrdersList = document.getElementById("customerOrdersList");
        elements.adminPanel = document.getElementById("adminPanel");
        elements.adminOrdersList = document.getElementById("adminOrdersList");
        elements.siteContentForm = document.getElementById("siteContentForm");
        elements.resetSiteContent = document.getElementById("resetSiteContent");
        elements.adminProductForm = document.getElementById("adminProductForm");
        elements.adminProductSelect = document.getElementById("adminProductSelect");
        elements.adminProductCategory = document.getElementById("adminProductCategory");
        elements.newProductButton = document.getElementById("newProductButton");
        elements.deleteProductButton = document.getElementById("deleteProductButton");
        elements.resetProductsButton = document.getElementById("resetProductsButton");
    }

    function bindEvents() {
        elements.productFilters.addEventListener("input", handleFilterChange);
        elements.productFilters.addEventListener("change", handleFilterChange);
        elements.clearFilters.addEventListener("click", clearFilters);
        elements.productsGrid.addEventListener("click", handleProductClick);
        elements.cartItems.addEventListener("click", handleCartClick);
        elements.cartToggle.addEventListener("click", openCart);
        elements.closeCart.addEventListener("click", closeCart);
        elements.cartBackdrop.addEventListener("click", closeCart);
        elements.checkoutButton.addEventListener("click", proceedToCheckout);
        elements.closeCheckout.addEventListener("click", closeCheckout);
        elements.closeSuccess.addEventListener("click", closeSuccessModal);
        elements.checkoutForm.addEventListener("submit", processCheckout);
        elements.region.addEventListener("change", updateOrderSummary);
        elements.checkoutModal.addEventListener("click", closeModalFromBackdrop);
        elements.successModal.addEventListener("click", closeModalFromBackdrop);
        elements.heroImage.addEventListener("error", handleHeroImageError);
        elements.customerRegisterForm.addEventListener("submit", registerCustomer);
        elements.customerLoginForm.addEventListener("submit", loginCustomer);
        elements.adminLoginForm.addEventListener("submit", loginAdmin);
        elements.logoutButton.addEventListener("click", logout);
        elements.siteContentForm.addEventListener("submit", saveSiteContentFromForm);
        elements.resetSiteContent.addEventListener("click", resetSiteContent);
        elements.adminProductForm.addEventListener("submit", saveProductFromForm);
        elements.adminProductSelect.addEventListener("change", handleAdminProductSelect);
        elements.newProductButton.addEventListener("click", prepareNewProductForm);
        elements.deleteProductButton.addEventListener("click", deleteSelectedProduct);
        elements.resetProductsButton.addEventListener("click", resetProducts);
        elements.adminOrdersList.addEventListener("change", handleAdminOrderChange);
        document.addEventListener("keydown", handleDocumentKeydown);
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener("click", handleSmoothScroll);
        });
    }

    function applySiteContent() {
        const content = state.siteContent;
        setText(elements.heroEyebrow, content.heroEyebrow);
        setText(elements.heroTitle, content.heroTitle);
        setText(elements.heroText, content.heroText);
        setText(elements.aboutIntro, content.aboutIntro);
        setText(elements.aboutDetail, content.aboutDetail);
        setText(elements.contactLocation, content.contactLocation);
        setText(elements.contactEmail, content.contactEmail);
        setText(elements.contactPhone, content.contactPhone);
        setText(elements.footerText, content.footerText);

        if (elements.heroImage) {
            elements.heroImage.src = content.heroImage || defaultSiteContent.heroImage;
            elements.heroImage.alt = content.heroImageAlt || defaultSiteContent.heroImageAlt;
        }

        document.title = `${content.heroTitle || "Baby Helena Shop"} - Catálogo Demo`;
    }

    function handleHeroImageError() {
        if (!elements.heroImage.src.includes(defaultSiteContent.heroImage.split("?")[0])) {
            elements.heroImage.src = defaultSiteContent.heroImage;
            elements.heroImage.alt = defaultSiteContent.heroImageAlt;
            showNotification("La imagen del banner no cargó; se usó la imagen demo.", "error");
        }
    }

    function fillSiteContentForm() {
        const form = elements.siteContentForm;
        if (!form) {
            return;
        }

        Object.entries(state.siteContent).forEach(([key, value]) => {
            const field = form.elements[key];
            if (field) {
                field.value = value || "";
            }
        });
    }

    function saveSiteContentFromForm(event) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        state.siteContent = normalizeSiteContent({
            heroEyebrow: formData.get("heroEyebrow"),
            heroTitle: formData.get("heroTitle"),
            heroText: formData.get("heroText"),
            heroImage: formData.get("heroImage"),
            heroImageAlt: formData.get("heroImageAlt"),
            aboutIntro: formData.get("aboutIntro"),
            aboutDetail: formData.get("aboutDetail"),
            contactLocation: formData.get("contactLocation"),
            contactEmail: formData.get("contactEmail"),
            contactPhone: formData.get("contactPhone"),
            footerText: formData.get("footerText")
        });

        saveSiteContent();
        applySiteContent();
        fillSiteContentForm();
        showNotification("Interfaz actualizada en esta demo.");
    }

    function resetSiteContent() {
        state.siteContent = normalizeSiteContent(defaultSiteContent);
        saveSiteContent();
        applySiteContent();
        fillSiteContentForm();
        showNotification("Textos e imagen del banner restaurados.");
    }

    function populateCategoryFilter() {
        const fragment = document.createDocumentFragment();

        categories.forEach((category) => {
            const option = document.createElement("option");
            option.value = category.id;
            option.textContent = category.label;
            fragment.appendChild(option);
        });

        elements.categoryFilter.appendChild(fragment);
    }

    function populateRegionSelect() {
        const fragment = document.createDocumentFragment();
        const emptyOption = document.createElement("option");
        emptyOption.value = "";
        emptyOption.textContent = "Seleccione región";
        fragment.appendChild(emptyOption);

        regions.forEach((region) => {
            const option = document.createElement("option");
            option.value = region.id;
            option.textContent = region.label;
            fragment.appendChild(option);
        });

        elements.region.replaceChildren(fragment);
    }

    function populateAdminCategoryOptions() {
        const fragment = document.createDocumentFragment();

        categories.forEach((category) => {
            const option = document.createElement("option");
            option.value = category.id;
            option.textContent = category.label;
            fragment.appendChild(option);
        });

        elements.adminProductCategory.replaceChildren(fragment);
    }

    function populateAdminProductSelect() {
        const fragment = document.createDocumentFragment();
        const newOption = document.createElement("option");
        newOption.value = "";
        newOption.textContent = "Crear producto nuevo";
        fragment.appendChild(newOption);

        products.forEach((product) => {
            const option = document.createElement("option");
            option.value = String(product.id);
            option.textContent = `${product.name} - ${formatPrice(product.price)}`;
            fragment.appendChild(option);
        });

        elements.adminProductSelect.replaceChildren(fragment);
        elements.adminProductSelect.value = state.editingProductId ? String(state.editingProductId) : "";
    }

    function handleFilterChange() {
        state.filters.search = elements.searchInput.value.trim().toLowerCase();
        state.filters.category = elements.categoryFilter.value;
        state.filters.delivery = elements.deliveryFilter.value;
        state.filters.inStockOnly = elements.stockFilter.checked;
        renderProducts();
    }

    function clearFilters() {
        elements.searchInput.value = "";
        elements.categoryFilter.value = "all";
        elements.deliveryFilter.value = "all";
        elements.stockFilter.checked = true;
        handleFilterChange();
        elements.searchInput.focus();
    }

    function getFilteredProducts() {
        return products.filter((product) => {
            const matchesSearch = !state.filters.search
                || product.name.toLowerCase().includes(state.filters.search)
                || product.description.toLowerCase().includes(state.filters.search);
            const matchesCategory = state.filters.category === "all" || product.category === state.filters.category;
            const matchesDelivery = state.filters.delivery === "all" || product.delivery === state.filters.delivery;
            const matchesStock = !state.filters.inStockOnly || product.stock > 0;

            return matchesSearch && matchesCategory && matchesDelivery && matchesStock;
        });
    }

    function renderProducts() {
        const visibleProducts = getFilteredProducts();
        const fragment = document.createDocumentFragment();

        if (visibleProducts.length === 0) {
            fragment.appendChild(createEmptyState("No encontramos productos con esos filtros.", "fa-magnifying-glass"));
        } else {
            visibleProducts.forEach((product) => {
                fragment.appendChild(createProductCard(product));
            });
        }

        elements.productsGrid.replaceChildren(fragment);
        elements.productsStatus.textContent = `${visibleProducts.length} producto${visibleProducts.length === 1 ? "" : "s"} visible${visibleProducts.length === 1 ? "" : "s"}.`;
    }

    function createProductCard(product) {
        const article = document.createElement("article");
        article.className = "product-card";
        article.setAttribute("role", "listitem");

        const media = document.createElement("div");
        media.className = "product-media";
        media.appendChild(createProductImage(product));

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = getCategoryLabel(product.category);

        const title = document.createElement("h3");
        title.className = "product-name";
        title.textContent = product.name;

        const description = document.createElement("p");
        description.className = "product-description";
        description.textContent = product.description;

        const meta = document.createElement("div");
        meta.className = "product-meta";
        meta.appendChild(createStockBadge(product.stock));
        meta.appendChild(createDeliveryBadge(product.delivery));

        const policy = document.createElement("p");
        policy.className = "product-policy";
        policy.textContent = product.policy;

        const price = document.createElement("div");
        price.className = "product-price";
        price.textContent = formatPrice(product.price);

        const button = document.createElement("button");
        button.className = "btn-add-cart";
        button.type = "button";
        button.dataset.productId = String(product.id);
        button.disabled = product.stock <= 0;
        button.setAttribute("aria-label", product.stock > 0 ? `Agregar ${product.name} al carrito` : `${product.name} sin stock`);
        appendIconText(button, "fa-cart-plus", product.stock > 0 ? "Agregar al carrito" : "Sin stock");

        info.append(category, title, description, meta, policy, price, button);
        article.append(media, info);
        return article;
    }

    function createProductImage(product) {
        const wrapper = document.createElement("div");
        wrapper.className = "product-image";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.imageAlt;
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => {
            image.remove();
            wrapper.appendChild(createImageFallback(product.name));
        }, { once: true });

        const caption = document.createElement("span");
        caption.className = "image-caption";
        caption.textContent = "Imagen referencial";

        wrapper.append(image, caption);
        return wrapper;
    }

    function createImageFallback(productName) {
        const fallback = document.createElement("span");
        fallback.className = "image-fallback";
        fallback.textContent = productName;
        return fallback;
    }

    function createStockBadge(stock) {
        const badge = document.createElement("span");
        badge.className = `product-badge ${stock > 0 ? "badge-stock" : "badge-out"}`;
        badge.textContent = stock > 0 ? `${stock} disponibles` : "Sin stock";
        return badge;
    }

    function createDeliveryBadge(delivery) {
        const badge = document.createElement("span");
        badge.className = "product-badge badge-delivery";
        badge.textContent = getDeliveryLabel(delivery);
        return badge;
    }

    function createEmptyState(message, iconName) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.setAttribute("role", "status");

        const icon = document.createElement("i");
        icon.className = `fas ${iconName}`;
        icon.setAttribute("aria-hidden", "true");

        const text = document.createElement("p");
        text.textContent = message;

        empty.append(icon, text);
        return empty;
    }

    function handleProductClick(event) {
        const button = event.target.closest(".btn-add-cart");
        if (!button) {
            return;
        }

        const productId = Number(button.dataset.productId);
        addToCart(productId);
    }

    function addToCart(productId) {
        const product = productById.get(productId);

        if (!product) {
            showNotification("No encontramos ese producto.", "error");
            return;
        }

        if (product.stock <= 0) {
            showNotification("Este producto no tiene stock disponible.", "error");
            return;
        }

        const existingItem = state.cart.find((item) => item.id === productId);

        if (existingItem) {
            if (existingItem.quantity >= product.stock) {
                showNotification("Ya agregaste todo el stock disponible.", "error");
                return;
            }
            existingItem.quantity += 1;
        } else {
            state.cart.push({ id: product.id, quantity: 1 });
        }

        saveCart();
        updateCartUI();
        showNotification(`${product.name} agregado al carrito.`);
    }

    function removeFromCart(productId) {
        state.cart = state.cart.filter((item) => item.id !== productId);
        saveCart();
        updateCartUI();
        showNotification("Producto eliminado del carrito.");
    }

    function updateQuantity(productId, change) {
        const item = state.cart.find((cartItem) => cartItem.id === productId);
        const product = productById.get(productId);

        if (!item || !product) {
            return;
        }

        const nextQuantity = item.quantity + change;

        if (nextQuantity <= 0) {
            removeFromCart(productId);
            return;
        }

        if (nextQuantity > product.stock) {
            showNotification("No hay más stock disponible para este producto.", "error");
            return;
        }

        item.quantity = nextQuantity;
        saveCart();
        updateCartUI();
    }

    function handleCartClick(event) {
        const button = event.target.closest("[data-cart-action]");
        if (!button) {
            return;
        }

        const productId = Number(button.dataset.productId);
        const action = button.dataset.cartAction;

        if (action === "increase") {
            updateQuantity(productId, 1);
        }

        if (action === "decrease") {
            updateQuantity(productId, -1);
        }

        if (action === "remove") {
            removeFromCart(productId);
        }
    }

    function updateCartUI() {
        state.cart = normalizeCart(state.cart);
        const totalItems = getTotalItems();
        elements.cartCount.textContent = String(totalItems);
        elements.cartCountText.textContent = `${totalItems} producto${totalItems === 1 ? "" : "s"} en el carrito`;
        elements.cartTotal.textContent = formatPrice(getSubtotal());
        elements.checkoutButton.disabled = state.cart.length === 0;

        const fragment = document.createDocumentFragment();

        if (state.cart.length === 0) {
            fragment.appendChild(createEmptyState("Tu carrito está vacío.", "fa-shopping-cart"));
        } else {
            state.cart.forEach((item) => {
                const product = productById.get(item.id);
                if (product) {
                    fragment.appendChild(createCartItem(item, product));
                }
            });
        }

        elements.cartItems.replaceChildren(fragment);
        updateOrderSummary();
    }

    function createCartItem(item, product) {
        const row = document.createElement("article");
        row.className = "cart-item";

        const image = document.createElement("img");
        image.className = "cart-item-image";
        image.src = product.image;
        image.alt = "";
        image.loading = "lazy";

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("h4");
        name.className = "cart-item-name";
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "cart-item-price";
        price.textContent = formatPrice(product.price);

        const quantityControls = document.createElement("div");
        quantityControls.className = "cart-item-quantity";
        quantityControls.setAttribute("aria-label", `Cantidad de ${product.name}`);

        const decrease = createCartActionButton("decrease", product.id, "Restar una unidad", "−");
        decrease.disabled = item.quantity <= 1;

        const quantity = document.createElement("span");
        quantity.className = "quantity-value";
        quantity.textContent = String(item.quantity);
        quantity.setAttribute("aria-live", "polite");

        const increase = createCartActionButton("increase", product.id, "Sumar una unidad", "+");
        increase.disabled = item.quantity >= product.stock;

        quantityControls.append(decrease, quantity, increase);
        details.append(name, price, quantityControls);

        const remove = createCartActionButton("remove", product.id, `Eliminar ${product.name}`, "");
        remove.className = "remove-item";
        const trash = document.createElement("i");
        trash.className = "fas fa-trash";
        trash.setAttribute("aria-hidden", "true");
        remove.appendChild(trash);

        row.append(image, details, remove);
        return row;
    }

    function createCartActionButton(action, productId, label, visibleText) {
        const button = document.createElement("button");
        button.className = "quantity-btn";
        button.type = "button";
        button.dataset.cartAction = action;
        button.dataset.productId = String(productId);
        button.setAttribute("aria-label", label);

        if (visibleText) {
            button.textContent = visibleText;
        }

        return button;
    }

    async function registerCustomer(event) {
        event.preventDefault();

        const form = event.currentTarget;
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const formData = new FormData(form);
        const name = cleanInput(formData.get("name"));
        const email = normalizeEmail(formData.get("email"));
        const password = String(formData.get("password") || "");

        if (email === ADMIN_EMAIL || state.accounts.some((account) => account.email === email)) {
            showNotification("Ese email ya tiene una cuenta demo.", "error");
            return;
        }

        const account = {
            id: generateId("CUS"),
            role: "customer",
            name,
            email,
            passwordHash: await hashPassword(email, password),
            createdAt: new Date().toISOString()
        };

        state.accounts.push(account);
        saveAccounts();
        setSession({
            role: "customer",
            name: account.name,
            email: account.email
        });
        form.reset();
        showNotification("Cuenta demo creada. Ya puedes revisar tus compras.");
    }

    async function loginCustomer(event) {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);
        const email = normalizeEmail(formData.get("email"));
        const password = String(formData.get("password") || "");
        const account = state.accounts.find((item) => item.email === email);

        if (!account || account.passwordHash !== await hashPassword(email, password)) {
            showNotification("Email o contraseña de cliente incorrectos.", "error");
            return;
        }

        setSession({
            role: "customer",
            name: account.name,
            email: account.email
        });
        form.reset();
        showNotification("Sesión de cliente iniciada.");
    }

    function loginAdmin(event) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const email = normalizeEmail(formData.get("email"));
        const password = String(formData.get("password") || "");

        if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
            showNotification("Credenciales de administrador incorrectas.", "error");
            return;
        }

        setSession({
            role: "admin",
            name: "Administrador Baby Helena",
            email: ADMIN_EMAIL
        });
        event.currentTarget.reset();
        showNotification("Panel administrador habilitado.");
    }

    function setSession(session) {
        state.currentSession = session;
        writeStorageJSON(SESSION_STORAGE_KEY, session);
        renderAccountUI();
    }

    function logout() {
        state.currentSession = null;
        removeStorageItem(SESSION_STORAGE_KEY);
        renderAccountUI();
        showNotification("Sesión cerrada.");
    }

    function renderAccountUI() {
        const session = state.currentSession;
        const isLoggedIn = Boolean(session);
        elements.accountAccess.hidden = isLoggedIn;
        elements.accountDashboard.hidden = !isLoggedIn;
        elements.customerDashboard.hidden = !session || session.role !== "customer";
        elements.adminPanel.hidden = !session || session.role !== "admin";

        if (!session) {
            return;
        }

        elements.currentSessionTitle.textContent = session.role === "admin" ? "Panel del dueño" : `Hola, ${session.name}`;
        elements.currentSessionMeta.textContent = `${session.email} · ${session.role === "admin" ? "Administrador demo" : "Cliente demo"}`;

        if (session.role === "customer") {
            renderCustomerOrders();
        }

        if (session.role === "admin") {
            fillSiteContentForm();
            populateAdminProductSelect();
            renderAdminOrders();
        }
    }

    function renderCustomerOrders() {
        const email = state.currentSession?.email;
        const customerOrders = state.orders.filter((order) => normalizeEmail(order.customer?.email) === email);
        const fragment = document.createDocumentFragment();

        if (customerOrders.length === 0) {
            fragment.appendChild(createEmptyState("Aún no tienes compras demo asociadas a esta cuenta.", "fa-receipt"));
        } else {
            customerOrders.forEach((order) => {
                fragment.appendChild(createOrderCard(order, false));
            });
        }

        elements.customerOrdersList.replaceChildren(fragment);
    }

    function renderAdminOrders() {
        const fragment = document.createDocumentFragment();

        if (state.orders.length === 0) {
            fragment.appendChild(createEmptyState("Todavía no hay pedidos demo.", "fa-receipt"));
        } else {
            state.orders.forEach((order) => {
                fragment.appendChild(createOrderCard(order, true));
            });
        }

        elements.adminOrdersList.replaceChildren(fragment);
    }

    function createOrderCard(order, isAdmin) {
        const card = document.createElement("article");
        card.className = "order-card";

        const header = document.createElement("div");
        header.className = "order-card-header";

        const title = document.createElement("h5");
        title.textContent = order.orderNumber;

        const status = document.createElement("span");
        status.className = "order-status";
        status.textContent = order.status;

        header.append(title, status);

        const meta = document.createElement("p");
        meta.className = "order-meta";
        meta.textContent = `${formatDate(order.createdAt)} · ${order.customer?.name || "Cliente demo"} · ${formatPrice(order.totals?.total || 0)}`;

        const items = document.createElement("ul");
        items.className = "order-items";
        (order.items || []).forEach((item) => {
            const row = document.createElement("li");
            row.textContent = `${item.name} x${item.quantity}`;
            items.appendChild(row);
        });

        card.append(header, meta, items);

        if (isAdmin) {
            const statusGroup = document.createElement("div");
            statusGroup.className = "form-group order-status-control";

            const label = document.createElement("label");
            label.textContent = "Cambiar estado";
            label.setAttribute("for", `status-${order.id}`);

            const select = document.createElement("select");
            select.id = `status-${order.id}`;
            select.dataset.orderId = order.id;
            ORDER_STATUSES.forEach((statusName) => {
                const option = document.createElement("option");
                option.value = statusName;
                option.textContent = statusName;
                select.appendChild(option);
            });
            select.value = order.status;

            statusGroup.append(label, select);
            card.appendChild(statusGroup);
        }

        return card;
    }

    function handleAdminOrderChange(event) {
        const select = event.target.closest("select[data-order-id]");
        if (!select) {
            return;
        }

        const order = state.orders.find((item) => item.id === select.dataset.orderId);
        if (!order) {
            return;
        }

        order.status = select.value;
        saveOrders();
        renderAccountUI();
        showNotification("Estado del pedido actualizado.");
    }

    function handleAdminProductSelect() {
        const productId = Number(elements.adminProductSelect.value);
        const product = productById.get(productId);

        if (!product) {
            prepareNewProductForm();
            return;
        }

        state.editingProductId = product.id;
        fillProductForm(product);
    }

    function fillProductForm(product) {
        const form = elements.adminProductForm;
        form.elements.name.value = product.name;
        form.elements.description.value = product.description;
        form.elements.price.value = product.price;
        form.elements.stock.value = product.stock;
        form.elements.category.value = product.category;
        form.elements.delivery.value = product.delivery;
        form.elements.image.value = product.image;
        form.elements.imageAlt.value = product.imageAlt;
        form.elements.policy.value = product.policy;
        elements.adminProductSelect.value = String(product.id);
        elements.deleteProductButton.disabled = false;
    }

    function prepareNewProductForm() {
        state.editingProductId = null;
        elements.adminProductForm.reset();
        elements.adminProductSelect.value = "";
        elements.adminProductCategory.value = categories[0]?.id || "";
        elements.adminProductForm.elements.delivery.value = "rm";
        elements.deleteProductButton.disabled = true;
    }

    function saveProductFromForm(event) {
        event.preventDefault();

        const form = event.currentTarget;
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const formData = new FormData(form);
        const product = normalizeProduct({
            id: state.editingProductId || getNextProductId(),
            name: formData.get("name"),
            description: formData.get("description"),
            price: formData.get("price"),
            stock: formData.get("stock"),
            category: formData.get("category"),
            delivery: formData.get("delivery"),
            image: formData.get("image"),
            imageAlt: formData.get("imageAlt"),
            policy: formData.get("policy")
        }, getNextProductId());

        const existingIndex = products.findIndex((item) => item.id === product.id);
        if (existingIndex >= 0) {
            products.splice(existingIndex, 1, product);
        } else {
            products.push(product);
        }

        saveProducts();
        refreshProductIndex();
        state.editingProductId = product.id;
        populateAdminProductSelect();
        fillProductForm(product);
        renderProducts();
        updateCartUI();
        showNotification("Producto guardado.");
    }

    function deleteSelectedProduct() {
        if (!state.editingProductId) {
            showNotification("Selecciona un producto para eliminar.", "error");
            return;
        }

        const productName = productById.get(state.editingProductId)?.name || "Producto";
        products = products.filter((product) => product.id !== state.editingProductId);
        saveProducts();
        refreshProductIndex();
        prepareNewProductForm();
        populateAdminProductSelect();
        renderProducts();
        updateCartUI();
        showNotification(`${productName} eliminado del catálogo.`);
    }

    function resetProducts() {
        products = cloneProducts(defaultProducts);
        saveProducts();
        refreshProductIndex();
        prepareNewProductForm();
        populateAdminProductSelect();
        renderProducts();
        updateCartUI();
        showNotification("Productos demo restaurados.");
    }

    function normalizeCart(cartItems) {
        const normalized = [];

        cartItems.forEach((item) => {
            const product = productById.get(Number(item.id));
            const quantity = Number(item.quantity);

            if (!product || !Number.isInteger(quantity) || quantity <= 0 || product.stock <= 0) {
                return;
            }

            const existingItem = normalized.find((nextItem) => nextItem.id === product.id);
            const safeQuantity = Math.min(quantity, product.stock);

            if (existingItem) {
                existingItem.quantity = Math.min(existingItem.quantity + safeQuantity, product.stock);
            } else {
                normalized.push({ id: product.id, quantity: safeQuantity });
            }
        });

        return normalized;
    }

    function loadCart() {
        const rawCart = readStorageJSON(CART_STORAGE_KEY, null) || readStorageJSON(LEGACY_CART_STORAGE_KEY, null);
        return Array.isArray(rawCart) ? normalizeCart(rawCart) : [];
    }

    function saveCart() {
        writeStorageJSON(CART_STORAGE_KEY, state.cart);
    }

    function openCart() {
        elements.cartSidebar.classList.add("active");
        elements.cartSidebar.setAttribute("aria-hidden", "false");
        elements.cartToggle.setAttribute("aria-expanded", "true");
        elements.cartBackdrop.hidden = false;
        openDialog(elements.cartSidebar, elements.closeCart);
    }

    function closeCart() {
        elements.cartSidebar.classList.remove("active");
        elements.cartSidebar.setAttribute("aria-hidden", "true");
        elements.cartToggle.setAttribute("aria-expanded", "false");
        elements.cartBackdrop.hidden = true;
        closeDialog(elements.cartSidebar, elements.cartToggle);
    }

    function proceedToCheckout() {
        if (state.cart.length === 0) {
            showNotification("Tu carrito está vacío.", "error");
            return;
        }

        closeCart();
        clearFormError();
        prefillCheckoutFromSession();
        updateOrderSummary();
        openModal(elements.checkoutModal, elements.checkoutForm.querySelector("input"));
    }

    function prefillCheckoutFromSession() {
        if (state.currentSession?.role !== "customer") {
            return;
        }

        const nameField = elements.checkoutForm.elements.name;
        const emailField = elements.checkoutForm.elements.email;
        if (!nameField.value) {
            nameField.value = state.currentSession.name;
        }
        if (!emailField.value) {
            emailField.value = state.currentSession.email;
        }
    }

    function closeCheckout() {
        closeModal(elements.checkoutModal, elements.cartToggle);
    }

    function closeSuccessModal() {
        closeModal(elements.successModal, elements.cartToggle);
    }

    function openModal(modal, focusTarget) {
        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        openDialog(modal, focusTarget || modal);
    }

    function closeModal(modal, fallbackFocus) {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        closeDialog(modal, fallbackFocus);
    }

    function openDialog(dialog, focusTarget) {
        state.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        state.activeDialog = dialog;
        elements.body.classList.add("modal-open");

        window.requestAnimationFrame(() => {
            const target = focusTarget || getFocusableElements(dialog)[0] || dialog;
            target.focus();
        });
    }

    function closeDialog(dialog, fallbackFocus) {
        if (state.activeDialog !== dialog) {
            return;
        }

        state.activeDialog = null;

        if (!isAnyDialogOpen()) {
            elements.body.classList.remove("modal-open");
        }

        const focusTarget = fallbackFocus || state.previousFocus;
        if (focusTarget && typeof focusTarget.focus === "function") {
            focusTarget.focus();
        }
    }

    function isAnyDialogOpen() {
        return elements.cartSidebar.classList.contains("active")
            || elements.checkoutModal.classList.contains("active")
            || elements.successModal.classList.contains("active");
    }

    function closeModalFromBackdrop(event) {
        if (event.target !== event.currentTarget) {
            return;
        }

        if (event.currentTarget === elements.checkoutModal) {
            closeCheckout();
        }

        if (event.currentTarget === elements.successModal) {
            closeSuccessModal();
        }
    }

    function handleDocumentKeydown(event) {
        if (event.key === "Escape") {
            if (elements.successModal.classList.contains("active")) {
                closeSuccessModal();
                return;
            }

            if (elements.checkoutModal.classList.contains("active")) {
                closeCheckout();
                return;
            }

            if (elements.cartSidebar.classList.contains("active")) {
                closeCart();
            }
        }

        if (event.key === "Tab" && state.activeDialog) {
            trapFocus(event, state.activeDialog);
        }
    }

    function trapFocus(event, dialog) {
        const focusable = getFocusableElements(dialog);

        if (focusable.length === 0) {
            event.preventDefault();
            dialog.focus();
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    function getFocusableElements(container) {
        return Array.from(container.querySelectorAll(focusableSelector))
            .filter((element) => element.offsetParent !== null || element === document.activeElement);
    }

    function updateOrderSummary() {
        if (!elements.orderSummary || !elements.checkoutTotal) {
            return;
        }

        const fragment = document.createDocumentFragment();

        state.cart.forEach((item) => {
            const product = productById.get(item.id);
            if (!product) {
                return;
            }

            fragment.appendChild(createSummaryRow(`${product.name} x${item.quantity}`, formatPrice(product.price * item.quantity)));
        });

        const subtotal = getSubtotal();
        const shippingCost = getShippingCost();
        const shippingLabel = shippingCost === null ? "Seleccione región" : formatPrice(shippingCost);
        fragment.appendChild(createSummaryRow("Subtotal", formatPrice(subtotal)));
        fragment.appendChild(createSummaryRow("Despacho demo", shippingLabel));

        const shippingNote = document.createElement("p");
        shippingNote.className = "summary-note";
        shippingNote.textContent = shipping.note || "Tarifa de despacho referencial.";
        fragment.appendChild(shippingNote);

        elements.orderSummary.replaceChildren(fragment);
        elements.checkoutTotal.textContent = formatPrice(subtotal + (shippingCost || 0));
    }

    function createSummaryRow(label, value) {
        const row = document.createElement("div");
        row.className = "summary-item";

        const labelElement = document.createElement("span");
        labelElement.textContent = label;

        const valueElement = document.createElement("span");
        valueElement.textContent = value;

        row.append(labelElement, valueElement);
        return row;
    }

    async function processCheckout(event) {
        event.preventDefault();
        clearFormError();

        const form = event.currentTarget;

        if (!form.checkValidity()) {
            setFormError("Revisa los campos marcados antes de continuar.");
            form.reportValidity();
            return;
        }

        const orderData = buildOrderData(form);

        if (!isValidEmail(orderData.customer.email)) {
            setFormError("Ingresa un email válido.");
            return;
        }

        if (!isValidChileanPhone(orderData.customer.phone)) {
            setFormError("Ingresa un teléfono chileno válido.");
            return;
        }

        const submitButton = form.querySelector('button[type="submit"]');
        setSubmitBusy(submitButton, true);

        try {
            const result = await submitOrder(orderData);
            saveOrder(createOrderRecord(result.orderNumber, orderData, result.demo));
            state.cart = [];
            saveCart();
            updateCartUI();
            form.reset();
            closeCheckout();
            showSuccessModal(result.orderNumber, result.demo);
            renderAccountUI();
        } catch (error) {
            setFormError("No se pudo registrar el pedido. Intenta nuevamente o configura el backend.");
            showNotification("Error al registrar el pedido.", "error");
        } finally {
            setSubmitBusy(submitButton, false);
        }
    }

    function buildOrderData(form) {
        const formData = new FormData(form);
        const subtotal = getSubtotal();
        const shippingCost = getShippingCost() || 0;

        return {
            mode: checkoutConfig.mode === "backend" ? "backend" : "demo",
            customer: {
                name: cleanInput(formData.get("name")),
                email: state.currentSession?.role === "customer" ? state.currentSession.email : normalizeEmail(formData.get("email")),
                phone: cleanInput(formData.get("phone")),
                address: cleanInput(formData.get("address")),
                city: cleanInput(formData.get("city")),
                region: cleanInput(formData.get("region"))
            },
            paymentMethod: cleanInput(formData.get("payment")),
            items: state.cart.map((item) => {
                const product = productById.get(item.id);
                return {
                    id: item.id,
                    name: product ? product.name : "Producto no disponible",
                    unitPrice: product ? product.price : 0,
                    quantity: item.quantity
                };
            }),
            totals: {
                subtotal,
                shipping: shippingCost,
                total: subtotal + shippingCost
            },
            createdAt: new Date().toISOString()
        };
    }

    async function submitOrder(orderData) {
        if (checkoutConfig.mode === "backend" && checkoutConfig.backendEndpoint) {
            const response = await fetch(checkoutConfig.backendEndpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                throw new Error(`Backend rejected order with status ${response.status}`);
            }

            const payload = await response.json();
            return {
                orderNumber: payload.orderNumber || generateOrderNumber(),
                demo: false
            };
        }

        await wait(900);
        return {
            orderNumber: generateOrderNumber(),
            demo: true
        };
    }

    function createOrderRecord(orderNumber, orderData, isDemo) {
        return {
            id: generateId("ORD"),
            orderNumber,
            status: ORDER_STATUSES[0],
            demo: isDemo,
            customer: orderData.customer,
            items: orderData.items,
            totals: orderData.totals,
            createdAt: orderData.createdAt
        };
    }

    function saveOrder(order) {
        state.orders.unshift(order);
        saveOrders();
    }

    function setSubmitBusy(button, isBusy) {
        button.disabled = isBusy;
        button.replaceChildren();

        if (isBusy) {
            const spinner = document.createElement("span");
            spinner.className = "spinner";
            spinner.setAttribute("aria-hidden", "true");
            button.append(spinner, document.createTextNode(" Registrando..."));
            return;
        }

        appendIconText(button, "fa-flask", "Simular pedido");
    }

    function showSuccessModal(orderNumber, isDemo) {
        elements.orderNumber.textContent = orderNumber;
        elements.successMessage.textContent = isDemo
            ? "El pedido fue simulado localmente. No se realizó ningún cargo real. Si inicias sesión con el mismo email, verás su estado en tu cuenta."
            : "El pedido fue enviado al backend configurado.";
        openModal(elements.successModal, elements.closeSuccess);
    }

    function setFormError(message) {
        elements.formError.textContent = message;
        elements.formError.hidden = false;
        elements.formError.focus?.();
    }

    function clearFormError() {
        elements.formError.textContent = "";
        elements.formError.hidden = true;
    }

    function showNotification(message, type = "success") {
        const notification = document.createElement("div");
        notification.className = `notification notification-${type}`;
        notification.setAttribute("role", type === "error" ? "alert" : "status");

        const icon = document.createElement("i");
        icon.className = `fas ${type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}`;
        icon.setAttribute("aria-hidden", "true");

        const text = document.createElement("span");
        text.textContent = message;

        const close = document.createElement("button");
        close.className = "notification-close";
        close.type = "button";
        close.setAttribute("aria-label", "Cerrar notificación");
        close.textContent = "×";
        close.addEventListener("click", () => notification.remove());

        notification.append(icon, text, close);
        elements.notificationRegion.appendChild(notification);

        window.setTimeout(() => {
            notification.classList.add("is-hiding");
            window.setTimeout(() => notification.remove(), 250);
        }, 4500);
    }

    function readStorageJSON(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeStorageJSON(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            state.storageAvailable = false;
            showStorageWarning();
            return false;
        }
    }

    function removeStorageItem(key) {
        try {
            window.localStorage.removeItem(key);
        } catch (error) {
            state.storageAvailable = false;
            showStorageWarning();
        }
    }

    function showStorageWarning() {
        if (state.storageWarningShown) {
            return;
        }

        state.storageWarningShown = true;
        showNotification("No se pudo guardar el estado en este navegador.", "error");
    }

    function loadProducts() {
        const storedProducts = readStorageJSON(PRODUCTS_STORAGE_KEY, null);
        return normalizeProductList(Array.isArray(storedProducts) ? storedProducts : defaultProducts);
    }

    function saveProducts() {
        writeStorageJSON(PRODUCTS_STORAGE_KEY, products);
    }

    function loadSiteContent() {
        return normalizeSiteContent(readStorageJSON(SITE_STORAGE_KEY, defaultSiteContent));
    }

    function saveSiteContent() {
        writeStorageJSON(SITE_STORAGE_KEY, state.siteContent);
    }

    function loadAccounts() {
        const storedAccounts = readStorageJSON(ACCOUNTS_STORAGE_KEY, []);
        return Array.isArray(storedAccounts)
            ? storedAccounts.filter((account) => account.role === "customer" && account.email && account.passwordHash)
            : [];
    }

    function saveAccounts() {
        writeStorageJSON(ACCOUNTS_STORAGE_KEY, state.accounts);
    }

    function loadSession() {
        return readStorageJSON(SESSION_STORAGE_KEY, null);
    }

    function normalizeSession(session) {
        if (!session || !session.role || !session.email) {
            removeStorageItem(SESSION_STORAGE_KEY);
            return null;
        }

        if (session.role === "admin" && session.email === ADMIN_EMAIL) {
            return session;
        }

        if (session.role === "customer" && state.accounts.some((account) => account.email === session.email)) {
            return session;
        }

        removeStorageItem(SESSION_STORAGE_KEY);
        return null;
    }

    function loadOrders() {
        const storedOrders = readStorageJSON(ORDERS_STORAGE_KEY, []);
        return Array.isArray(storedOrders) ? storedOrders : [];
    }

    function saveOrders() {
        writeStorageJSON(ORDERS_STORAGE_KEY, state.orders);
    }

    function normalizeSiteContent(siteContent) {
        return {
            ...defaultSiteContent,
            ...Object.fromEntries(Object.entries(siteContent || {}).map(([key, value]) => [key, cleanInput(value)]))
        };
    }

    function normalizeProductList(productList) {
        const normalized = [];
        let nextId = getMaxProductId(productList) + 1;

        productList.forEach((product) => {
            const candidate = normalizeProduct(product, nextId);

            if (normalized.some((item) => item.id === candidate.id)) {
                candidate.id = nextId;
            }

            normalized.push(candidate);
            nextId = Math.max(nextId, candidate.id + 1);
        });

        return normalized;
    }

    function normalizeProduct(product, fallbackId) {
        const id = Number.isInteger(Number(product.id)) && Number(product.id) > 0 ? Number(product.id) : fallbackId;
        const name = cleanInput(product.name) || "Producto sin nombre";
        const category = categories.some((item) => item.id === product.category) ? product.category : categories[0]?.id || "ropa";
        const delivery = ["rm", "regional", "pickup"].includes(product.delivery) ? product.delivery : "rm";
        const image = cleanInput(product.image) || defaultSiteContent.heroImage;

        return {
            id,
            name,
            description: cleanInput(product.description) || "Descripción pendiente.",
            price: Math.max(0, Math.round(Number(product.price) || 0)),
            category,
            stock: Math.max(0, Math.floor(Number(product.stock) || 0)),
            delivery,
            policy: cleanInput(product.policy) || "Política por configurar.",
            image,
            imageAlt: cleanInput(product.imageAlt) || name
        };
    }

    function refreshProductIndex() {
        productById = new Map(products.map((product) => [product.id, product]));
    }

    function cloneProducts(productList) {
        return productList.map((product) => ({ ...product }));
    }

    function getMaxProductId(productList) {
        return productList.reduce((maxId, product) => Math.max(maxId, Number(product.id) || 0), 0);
    }

    function getNextProductId() {
        return getMaxProductId(products) + 1;
    }

    function getSubtotal() {
        return state.cart.reduce((sum, item) => {
            const product = productById.get(item.id);
            return product ? sum + product.price * item.quantity : sum;
        }, 0);
    }

    function getTotalItems() {
        return state.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    function getShippingCost() {
        const selectedRegion = regions.find((region) => region.id === elements.region.value);

        if (!selectedRegion) {
            return null;
        }

        if (selectedRegion.shippingZone === "rm") {
            return Number(shipping.rmCost) || 0;
        }

        return Number(shipping.regionalCost) || 0;
    }

    function getCategoryLabel(categoryId) {
        const category = categories.find((item) => item.id === categoryId);
        return category ? category.label : "Producto";
    }

    function getDeliveryLabel(delivery) {
        const labels = {
            rm: "RM 2-4 días",
            regional: "Regiones 4-7 días",
            pickup: "Retiro coordinado"
        };

        return labels[delivery] || "Despacho por coordinar";
    }

    function cleanInput(value) {
        return String(value || "").trim();
    }

    function normalizeEmail(value) {
        return cleanInput(value).toLowerCase();
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidChileanPhone(phone) {
        return /^(\+?56)?9\d{8}$/.test(phone.replace(/\s/g, ""));
    }

    async function hashPassword(email, password) {
        const value = `${normalizeEmail(email)}::${password}`;

        if (window.crypto?.subtle && window.TextEncoder) {
            const bytes = new TextEncoder().encode(value);
            const digest = await window.crypto.subtle.digest("SHA-256", bytes);
            return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
        }

        let hash = 0;
        for (let index = 0; index < value.length; index += 1) {
            hash = ((hash << 5) - hash) + value.charCodeAt(index);
            hash |= 0;
        }
        return `fallback-${Math.abs(hash).toString(36)}`;
    }

    function formatPrice(price) {
        return new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP",
            minimumFractionDigits: 0
        }).format(price);
    }

    function formatDate(value) {
        return new Intl.DateTimeFormat("es-CL", {
            dateStyle: "medium",
            timeStyle: "short"
        }).format(new Date(value));
    }

    function generateOrderNumber() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).slice(2, 8).toUpperCase();
        return `BH-DEMO-${timestamp}-${random}`;
    }

    function generateId(prefix) {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).slice(2, 8).toUpperCase();
        return `${prefix}-${timestamp}-${random}`;
    }

    function wait(milliseconds) {
        return new Promise((resolve) => {
            window.setTimeout(resolve, milliseconds);
        });
    }

    function appendIconText(parent, iconName, text) {
        const icon = document.createElement("i");
        icon.className = `fas ${iconName}`;
        icon.setAttribute("aria-hidden", "true");
        parent.append(icon, document.createTextNode(` ${text}`));
    }

    function setText(element, value) {
        if (element) {
            element.textContent = value || "";
        }
    }

    function handleSmoothScroll(event) {
        const targetId = event.currentTarget.getAttribute("href");

        if (!targetId || targetId === "#") {
            return;
        }

        const target = document.querySelector(targetId);

        if (!target) {
            return;
        }

        event.preventDefault();
        target.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
})();
