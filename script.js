(() => {
    "use strict";

    const CART_STORAGE_KEY = "baby-helena-cart-v2";
    const LEGACY_CART_STORAGE_KEY = "cart";
    const data = window.BHShopData || {};
    const products = Array.isArray(data.products) ? data.products : [];
    const categories = Array.isArray(data.categories) ? data.categories : [];
    const regions = Array.isArray(data.regions) ? data.regions : [];
    const shipping = data.shipping || {};
    const checkoutConfig = data.checkout || { mode: "demo", backendEndpoint: "" };
    const productById = new Map(products.map((product) => [product.id, product]));
    const focusableSelector = [
        "a[href]",
        "button:not([disabled])",
        "input:not([disabled])",
        "select:not([disabled])",
        "textarea:not([disabled])",
        "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    const state = {
        cart: [],
        filters: {
            search: "",
            category: "all",
            delivery: "all",
            inStockOnly: true
        },
        activeDialog: null,
        previousFocus: null,
        storageAvailable: true,
        storageWarningShown: false
    };

    const elements = {};

    document.addEventListener("DOMContentLoaded", init);

    function init() {
        cacheElements();
        state.cart = loadCart();
        populateCategoryFilter();
        populateRegionSelect();
        bindEvents();
        renderProducts();
        updateCartUI();
    }

    function cacheElements() {
        elements.body = document.body;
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
        document.addEventListener("keydown", handleDocumentKeydown);
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener("click", handleSmoothScroll);
        });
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
        try {
            const rawCart = window.localStorage.getItem(CART_STORAGE_KEY)
                || window.localStorage.getItem(LEGACY_CART_STORAGE_KEY);

            if (!rawCart) {
                return [];
            }

            const parsedCart = JSON.parse(rawCart);
            return Array.isArray(parsedCart) ? normalizeCart(parsedCart) : [];
        } catch (error) {
            state.storageAvailable = false;
            return [];
        }
    }

    function saveCart() {
        try {
            window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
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
        showNotification("No se pudo guardar el carrito en este navegador.", "error");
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
        updateOrderSummary();
        openModal(elements.checkoutModal, elements.checkoutForm.querySelector("input"));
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
            state.cart = [];
            saveCart();
            updateCartUI();
            form.reset();
            closeCheckout();
            showSuccessModal(result.orderNumber, result.demo);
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
                email: cleanInput(formData.get("email")),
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
            ? "El pedido fue simulado localmente. No se realizó ningún cargo real."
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

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidChileanPhone(phone) {
        return /^(\+?56)?9\d{8}$/.test(phone.replace(/\s/g, ""));
    }

    function formatPrice(price) {
        return new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP",
            minimumFractionDigits: 0
        }).format(price);
    }

    function generateOrderNumber() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).slice(2, 8).toUpperCase();
        return `BH-DEMO-${timestamp}-${random}`;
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
