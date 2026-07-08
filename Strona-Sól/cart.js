const DEFAULT_PRODUCT = {
    id: "sol-klodawska-rozowa",
    name: "Naturalna Różowa Sól Kłodawska (1kg)",
    price: 24.99,
    unit: "słoik szklany 1kg",
    image: "assets/salt.png",
    description: "Ręcznie selekcjonowane, grube kryształy soli o naturalnym, delikatnym różowym zabarwieniu. Pakowana w elegancki, ekologiczny szklany słoik z drewnianą pokrywką – idealna zarówno do kuchni jako sól spożywcza, jak i do relaksujących kąpieli solankowych.",
    category: "Spożywcza"
};

let MAIN_PRODUCT = JSON.parse(localStorage.getItem('klodawa_product_info')) || DEFAULT_PRODUCT;

// Koszyk zapisywany w LocalStorage
let cart = JSON.parse(localStorage.getItem('klodawa_cart')) || [];

// Inicjalizacja po załadowaniu dokumentu
document.addEventListener('DOMContentLoaded', () => {
    // Dynamiczne wczytywanie danych produktu na stronie głównej
    updateHomepageProductDetails();
    initCartUI();
    updateCartCount();
    renderCartDrawer();
});

// Aktualizuje dane o produkcie na stronie głównej na podstawie danych z LocalStorage
function updateHomepageProductDetails() {
    const titleEl = document.querySelector('.product-title');
    const priceEl = document.querySelector('.price-current');
    const unitEl = document.querySelector('.price-unit');
    const descEl = document.querySelector('.product-description-short');

    if (titleEl) titleEl.textContent = MAIN_PRODUCT.name;
    if (priceEl) priceEl.textContent = `${MAIN_PRODUCT.price.toFixed(2)} zł`;
    if (unitEl) unitEl.textContent = `/ ${MAIN_PRODUCT.unit}`;
    if (descEl) descEl.textContent = MAIN_PRODUCT.description;
}

// Funkcja inicjalizująca elementy UI koszyka (otwieranie/zamykanie)
function initCartUI() {
    const cartToggleBtns = document.querySelectorAll('.nav-cart-btn, .open-cart-trigger');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartCloseBtn = document.getElementById('cartCloseBtn');

    if (cartToggleBtns && cartDrawer && cartOverlay) {
        cartToggleBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                cartDrawer.classList.add('open');
                cartOverlay.classList.add('open');
                renderCartDrawer();
            });
        });
    }

    if (cartCloseBtn && cartDrawer && cartOverlay) {
        [cartCloseBtn, cartOverlay].forEach(el => {
            el.addEventListener('click', () => {
                cartDrawer.classList.remove('open');
                cartOverlay.classList.remove('open');
            });
        });
    }
    
    // Inicjalizacja selektora ilości na stronie głównej/produktu
    const qtyMinus = document.querySelector('.qty-btn.minus');
    const qtyPlus = document.querySelector('.qty-btn.plus');
    const qtyInput = document.querySelector('.qty-input');

    if (qtyMinus && qtyPlus && qtyInput) {
        qtyMinus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            if (val > 1) qtyInput.value = val - 1;
        });

        qtyPlus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value) || 1;
            qtyInput.value = val + 1;
        });
    }
}

// Dodawanie produktu do koszyka
function addToCart(productId, quantity = 1) {
    const qty = parseInt(quantity) || 1;
    
    // Sprawdź czy produkt już jest w koszyku
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        // Dodaj nowy produkt (na razie mamy jeden, więc używamy MAIN_PRODUCT)
        if (productId === MAIN_PRODUCT.id) {
            cart.push({
                ...MAIN_PRODUCT,
                quantity: qty
            });
        }
    }
    
    saveCart();
    updateCartCount();
    renderCartDrawer();
    showToast(`Dodano ${qty} szt. do koszyka!`);
    
    // Opcjonalne: otwórz koszyk po dodaniu
    setTimeout(() => {
        const cartDrawer = document.getElementById('cartDrawer');
        const cartOverlay = document.getElementById('cartOverlay');
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.add('open');
            cartOverlay.classList.add('open');
        }
    }, 300);
}

// Zmiana ilości produktu w koszyku
function updateQuantity(productId, newQty) {
    const qty = parseInt(newQty);
    if (qty <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = qty;
        saveCart();
        updateCartCount();
        renderCartDrawer();
        
        // Jeśli jesteśmy na stronie checkout, zaktualizuj tamtejsze podsumowanie
        if (typeof renderCheckoutSummary === 'function') {
            renderCheckoutSummary();
        }
    }
}

// Usuwanie produktu z koszyka
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCartDrawer();
    
    if (typeof renderCheckoutSummary === 'function') {
        renderCheckoutSummary();
    }
    showToast("Usunięto produkt z koszyka.");
}

// Zapis koszyka w pamięci przeglądarki
function saveCart() {
    localStorage.setItem('klodawa_cart', JSON.stringify(cart));
}

// Aktualizacja licznika koszyka w menu
function updateCartCount() {
    const cartCounts = document.querySelectorAll('.cart-count');
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    cartCounts.forEach(el => {
        el.textContent = totalCount;
        // Ukryj licznik jeśli koszyk jest pusty
        if (totalCount === 0) {
            el.style.display = 'none';
        } else {
            el.style.display = 'flex';
        }
    });
}

// Renderowanie zawartości koszyka w panelu bocznym
function renderCartDrawer() {
    const cartBody = document.getElementById('cartBody');
    const cartTotalsVal = document.getElementById('cartTotalsVal');
    const checkoutBtn = document.getElementById('cartCheckoutBtn');
    
    if (!cartBody) return;
    
    if (cart.length === 0) {
        cartBody.innerHTML = `
            <div class="cart-empty-message">
                <span class="cart-empty-icon">🛒</span>
                <p>Twój koszyk jest pusty</p>
                <p style="font-size: 0.85rem; margin-top: 5px;">Dodaj naszą unikalną sól, aby poczuć jej zdrowotną moc.</p>
            </div>
        `;
        if (cartTotalsVal) cartTotalsVal.textContent = '0,00 zł';
        if (checkoutBtn) checkoutBtn.style.display = 'none';
        return;
    }
    
    if (checkoutBtn) checkoutBtn.style.display = 'block';
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        html += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">${item.price.toFixed(2)} zł / ${item.unit}</div>
                    <div class="cart-item-qty">
                        <button class="cart-item-qty-btn" onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span class="cart-item-qty-val">${item.quantity}</span>
                        <button class="cart-item-qty-btn" onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <div style="text-align: right; display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
                    <div style="font-family: 'Playfair Display', serif; font-weight: 600;">${itemTotal.toFixed(2)} zł</div>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">Usuń</button>
                </div>
            </div>
        `;
    });
    
    cartBody.innerHTML = html;
    if (cartTotalsVal) cartTotalsVal.textContent = `${total.toFixed(2)} zł`;
}

// Wyświetlanie powiadomień typu Toast
function showToast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <span class="toast-icon">✓</span>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Usuń powiadomienie po 3 sekundach
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s reverse forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 2700);
}

// Szybki zakup (Kup teraz) - dodaje i przechodzi bezpośrednio do kasy
function quickPurchase(productId, quantity = 1) {
    addToCart(productId, quantity);
    setTimeout(() => {
        window.location.href = 'checkout.html';
    }, 400);
}
