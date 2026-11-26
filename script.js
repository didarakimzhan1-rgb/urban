
"use strict";

// ========================================
// 1. ТОВАРЫ МАГАЗИНА
// ========================================

const products = [
  {
    id: 1,
    name: "Essential Oversized Tee",
    category: "tshirts",
    categoryName: "Футболки",
    price: 12990,
    oldPrice: null,
    badge: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=85",
    description: "Базовая оверсайз-футболка из мягкого хлопка. Свободный крой, минималистичный дизайн и комфорт на каждый день.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 2,
    name: "Urban Heavy Hoodie",
    category: "hoodies",
    categoryName: "Худи",
    price: 24990,
    oldPrice: 29990,
    badge: "SALE",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=85",
    description: "Плотное худи свободного кроя. Удобный капюшон, мягкая внутренняя сторона и универсальный силуэт.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 3,
    name: "Street Cargo Pants",
    category: "pants",
    categoryName: "Брюки",
    price: 21990,
    oldPrice: null,
    badge: "NEW",
    image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=700&q=85",
    description: "Функциональные карго-брюки с практичными карманами и свободной посадкой. Созданы для городского ритма.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 4,
    name: "Minimal Crossbody Bag",
    category: "accessories",
    categoryName: "Аксессуары",
    price: 9990,
    oldPrice: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85",
    description: "Компактная городская сумка для телефона, ключей и повседневных мелочей. Лаконичный дизайн и удобный ремень.",
    sizes: ["ONE SIZE"]
  },
  {
    id: 5,
    name: "Graphic Statement Tee",
    category: "tshirts",
    categoryName: "Футболки",
    price: 14990,
    oldPrice: null,
    badge: "NEW",
    image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=700&q=85",
    description: "Футболка с выразительным уличным характером. Отлично сочетается с джинсами, карго и кроссовками.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 6,
    name: "Core Zip Hoodie",
    category: "hoodies",
    categoryName: "Худи",
    price: 27990,
    oldPrice: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=700&q=85",
    description: "Худи на молнии с универсальным силуэтом. Идеальный дополнительный слой для прохладной погоды.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 7,
    name: "Relaxed Street Pants",
    category: "pants",
    categoryName: "Брюки",
    price: 18990,
    oldPrice: 22990,
    badge: "SALE",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&q=85",
    description: "Повседневные брюки свободного кроя. Комфортная посадка и минималистичный дизайн для ежедневных образов.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 8,
    name: "Urban Everyday Cap",
    category: "accessories",
    categoryName: "Аксессуары",
    price: 7990,
    oldPrice: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=700&q=85",
    description: "Универсальная бейсболка для завершения повседневного образа. Лаконичный силуэт и регулируемая посадка.",
    sizes: ["ONE SIZE"]
  }
];

// ========================================
// 2. СОСТОЯНИЕ И СОХРАНЕНИЕ
// ========================================

function loadSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

let cart = loadSaved("urban-cart", []);
let favorites = loadSaved("urban-favorites", []);
let activeCategory = "all";
let searchQuery = "";
let sortMode = "default";
let selectedProductSize = "M";
let activeProductId = null;
let lastFocusedElement = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const productGrid = $("#product-grid");
const emptyState = $("#empty-state");
const resultsInfo = $("#results-info");
const cartDrawer = $("#cart-drawer");
const favoritesDrawer = $("#favorites-drawer");
const overlay = $("#overlay");
const productModal = $("#product-modal");
const infoModal = $("#info-modal");
const searchBar = $("#search-bar");
const searchInput = $("#search-input");

function saveState() {
  try {
    localStorage.setItem("urban-cart", JSON.stringify(cart));
    localStorage.setItem("urban-favorites", JSON.stringify(favorites));
  } catch {
    showToast("Не удалось сохранить данные в браузере.");
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU").format(value) + " ₸";
}

function getProduct(id) {
  return products.find(product => product.id === Number(id));
}

// ========================================
// 3. УВЕДОМЛЕНИЯ
// ========================================

function showToast(message) {
  const container = $("#toast-container");
  const toast = document.createElement("div");

  toast.className = "toast";
  toast.textContent = message;
  container.append(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 2800);
}

// ========================================
// 4. КАТАЛОГ И ФИЛЬТРЫ
// ========================================

function getFilteredProducts() {
  let result = products.filter(product => {
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;

    const text = (
      product.name + " " + product.categoryName
    ).toLocaleLowerCase("ru");

    const matchesSearch = text.includes(searchQuery.toLocaleLowerCase("ru"));

    const matchesFavorites =
      !showFavoritesOnly || favorites.includes(product.id);

    return matchesCategory && matchesSearch && matchesFavorites;
  });

  if (sortMode === "price-asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortMode === "price-desc") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortMode === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}

let showFavoritesOnly = false;

function renderProducts() {
  const filtered = getFilteredProducts();

  productGrid.innerHTML = "";

  resultsInfo.textContent =
    `Найдено товаров: ${filtered.length}`;

  emptyState.classList.toggle("hidden", filtered.length !== 0);
  productGrid.classList.toggle("hidden", filtered.length === 0);

  filtered.forEach((product, index) => {
    const isFavorite = favorites.includes(product.id);
    const card = document.createElement("article");

    card.className = "product-card";
    card.style.animationDelay = `${Math.min(index * 45, 300)}ms`;

    const badge = product.badge
      ? `<span class="product-badge ${product.badge === "SALE" ? "sale" : ""}">${product.badge}</span>`
      : "";

    const oldPrice = product.oldPrice
      ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>`
      : "";

    card.innerHTML = `
      <div class="product-image-wrap">
        ${badge}
        <button
          class="product-favorite ${isFavorite ? "active" : ""}"
          data-favorite="${product.id}"
          aria-label="${isFavorite ? "Убрать из избранного" : "В избранное"}"
          aria-pressed="${isFavorite}"
        >${isFavorite ? "♥" : "♡"}</button>
        <img
          class="product-image"
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
        >
        <button class="quick-view" data-view="${product.id}">
          БЫСТРЫЙ ПРОСМОТР ↗
        </button>
      </div>
      <div class="product-info">
        <p class="product-category">${product.categoryName}</p>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-bottom">
          <div class="product-price">
            ${formatPrice(product.price)}${oldPrice}
          </div>
          <button
            class="add-btn"
            data-add="${product.id}"
            aria-label="Добавить ${product.name} в корзину"
          >+</button>
        </div>
      </div>
    `;

    productGrid.append(card);
  });
}

$("#filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  showFavoritesOnly = false;

  $$(".filter-btn").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  renderProducts();
});

$("#sort-select").addEventListener("change", event => {
  sortMode = event.target.value;
  renderProducts();
});

$("#reset-filters").addEventListener("click", () => {
  activeCategory = "all";
  searchQuery = "";
  sortMode = "default";
  showFavoritesOnly = false;

  searchInput.value = "";
  $("#sort-select").value = "default";

  $$(".filter-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === "all"
    );
  });

  renderProducts();
});

// ========================================
// 5. ПОИСК
// ========================================

$("#search-toggle").addEventListener("click", () => {
  searchBar.classList.toggle("open");

  if (searchBar.classList.contains("open")) {
    searchInput.focus();
  } else {
    searchQuery = "";
    searchInput.value = "";
    renderProducts();
  }
});

$("#search-close").addEventListener("click", () => {
  searchBar.classList.remove("open");
  searchQuery = "";
  searchInput.value = "";
  renderProducts();
});

searchInput.addEventListener("input", event => {
  searchQuery = event.target.value.trim();
  showFavoritesOnly = false;
  renderProducts();

  if (searchQuery) {
    $("#catalog").scrollIntoView({ behavior: "smooth" });
  }
});

// ========================================
// 6. ИЗБРАННОЕ
// ========================================

function toggleFavorite(id) {
  id = Number(id);

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    showToast("Товар удалён из избранного");
  } else {
    favorites.push(id);
    showToast("Добавлено в избранное ♥");
  }

  saveState();
  updateCounters();
  renderProducts();
  renderFavorites();
}

function updateCounters() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  $("#cart-count").textContent = totalItems;
  $("#favorite-count").textContent = favorites.length;
  $("#drawer-cart-count").textContent = `(${totalItems})`;
  $("#drawer-fav-count").textContent = `(${favorites.length})`;
}

function renderFavorites() {
  const container = $("#favorite-items");
  container.innerHTML = "";

  const items = favorites
    .map(id => getProduct(id))
    .filter(Boolean);

  if (items.length === 0) {
    container.innerHTML = `
      <div class="drawer-empty">
        <strong>ПОКА ПУСТО</strong>
        Здесь будут товары, которые тебе понравились.
      </div>
    `;
    return;
  }

  items.forEach(product => {
    const row = document.createElement("div");
    row.className = "favorite-row";

    row.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div>
        <h4>${product.name}</h4>
        <p>${formatPrice(product.price)}</p>
        <button class="btn btn-outline" data-fav-add="${product.id}">
          В КОРЗИНУ +
        </button>
        <button
          class="remove-item"
          data-favorite="${product.id}"
          aria-label="Удалить из избранного"
        >Удалить ♥</button>
      </div>
    `;

    container.append(row);
  });
}

// ========================================
// 7. КОРЗИНА
// ========================================

function addToCart(id, size = "M") {
  const product = getProduct(id);
  if (!product) return;

  const existing = cart.find(
    item => item.id === product.id && item.size === size
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      size,
      quantity: 1
    });
  }

  saveState();
  updateCounters();
  renderCart();
  showToast(`${product.name} добавлен в корзину`);
}

function changeQuantity(id, size, delta) {
  const item = cart.find(
    entry => entry.id === Number(id) && entry.size === size
  );

  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    cart = cart.filter(entry => entry !== item);
  }

  saveState();
  updateCounters();
  renderCart();
}

function removeFromCart(id, size) {
  cart = cart.filter(
    item => !(item.id === Number(id) && item.size === size)
  );

  saveState();
  updateCounters();
  renderCart();
  showToast("Товар удалён из корзины");
}

function renderCart() {
  const container = $("#cart-items");
  container.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    const product = getProduct(item.id);
    if (!product) return;

    total += product.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="cart-item-info">
        <h4>${product.name}</h4>
        <p>Размер: ${item.size}</p>
        <span class="cart-item-price">${formatPrice(product.price * item.quantity)}</span>
        <div class="quantity-control">
          <button data-qty="-1" data-id="${product.id}" data-size="${item.size}" aria-label="Уменьшить количество">−</button>
          <span>${item.quantity}</span>
          <button data-qty="1" data-id="${product.id}" data-size="${item.size}" aria-label="Увеличить количество">+</button>
        </div>
      </div>
      <button class="remove-item" data-remove="${product.id}" data-size="${item.size}" aria-label="Удалить товар">✕</button>
    `;

    container.append(row);
  });

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="drawer-empty">
        <strong>КОРЗИНА ПУСТА</strong>
        Самое время найти что-нибудь в своём стиле.
      </div>
    `;
  }

  $("#cart-total").textContent = formatPrice(total);
}

$("#cart-items").addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-qty]");
  const removeButton = event.target.closest("[data-remove]");

  if (quantityButton) {
    changeQuantity(
      quantityButton.dataset.id,
      quantityButton.dataset.size,
      Number(quantityButton.dataset.qty)
    );
  }

  if (removeButton) {
    removeFromCart(
      removeButton.dataset.remove,
      removeButton.dataset.size
    );
  }
});

// ========================================
// 8. МОДАЛЬНОЕ ОКНО ТОВАРА
// ========================================

function openProductModal(id) {
  const product = getProduct(id);
  if (!product) return;

  activeProductId = product.id;
  selectedProductSize = product.sizes[0];

  const content = $("#product-modal-content");

  content.innerHTML = `
    <div class="product-detail">
      <div class="product-detail-image">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="product-detail-info">
        <span class="product-category">${product.categoryName}</span>
        <h2>${product.name}</h2>
        <div class="detail-price">${formatPrice(product.price)}</div>
        <p>${product.description}</p>
        <p style="margin-top:20px; margin-bottom:10px;">РАЗМЕР</p>
        <div class="size-options">
          ${product.sizes.map((size, index) => `
            <button
              class="size-option ${index === 0 ? "active" : ""}"
              data-size-option="${size}"
            >${size}</button>
          `).join("")}
        </div>
        <button class="btn btn-primary detail-add" id="detail-add">
          ДОБАВИТЬ В КОРЗИНУ ↗
        </button>
      </div>
    </div>
  `;

  openModal(productModal);
}

$("#product-modal-content").addEventListener("click", event => {
  const sizeButton = event.target.closest("[data-size-option]");

  if (sizeButton) {
    selectedProductSize = sizeButton.dataset.sizeOption;

    $$(".size-option", $("#product-modal-content")).forEach(button => {
      button.classList.toggle("active", button === sizeButton);
    });
  }

  if (event.target.closest("#detail-add")) {
    addToCart(activeProductId, selectedProductSize);
    closeAllPanels();
    openDrawer(cartDrawer);
  }
});

// ========================================
// 9. ОБРАБОТКА КЛИКОВ ПО КАТАЛОГУ
// ========================================

productGrid.addEventListener("click", event => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const addButton = event.target.closest("[data-add]");
  const viewButton = event.target.closest("[data-view]");

  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favorite);
    return;
  }

  if (addButton) {
    const product = getProduct(addButton.dataset.add);
    if (product) {
      addToCart(product.id, product.sizes[0]);
    }
    return;
  }

  if (viewButton) {
    openProductModal(viewButton.dataset.view);
  }
});

$("#favorite-items").addEventListener("click", event => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const addButton = event.target.closest("[data-fav-add]");

  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favorite);
  }

  if (addButton) {
    const product = getProduct(addButton.dataset.favAdd);

    if (product) {
      addToCart(product.id, product.sizes[0]);
    }
  }
});

// ========================================
// 10. БОКОВЫЕ ПАНЕЛИ И ОКНА
// ========================================

function openDrawer(drawer) {
  closeAllPanels();

  lastFocusedElement = document.activeElement;

  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  overlay.classList.add("open");
  document.body.classList.add("no-scroll");

  const closeButton = $("[data-close]", drawer);
  if (closeButton) closeButton.focus();
}

function openModal(modal) {
  closeAllPanels();

  lastFocusedElement = document.activeElement;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  overlay.classList.add("open");
  document.body.classList.add("no-scroll");

  const closeButton = $("[data-close]", modal);
  if (closeButton) closeButton.focus();
}

function closeAllPanels() {
  [cartDrawer, favoritesDrawer].forEach(drawer => {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  });

  [productModal, infoModal].forEach(modal => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  });

  overlay.classList.remove("open");
  document.body.classList.remove("no-scroll");

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus({ preventScroll: true });
  }
}

$("#cart-toggle").addEventListener("click", () => {
  openDrawer(cartDrawer);
});

$("#favorites-toggle").addEventListener("click", () => {
  showFavoritesOnly = false;
  renderFavorites();
  openDrawer(favoritesDrawer);
});

overlay.addEventListener("click", closeAllPanels);

$$("[data-close]").forEach(button => {
  button.addEventListener("click", closeAllPanels);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeAllPanels();
    searchBar.classList.remove("open");
    $("#nav").classList.remove("open");
  }
});

// ========================================
// 11. МОБИЛЬНОЕ МЕНЮ
// ========================================

$("#menu-toggle").addEventListener("click", () => {
  const nav = $("#nav");
  const isOpen = nav.classList.toggle("open");

  $("#menu-toggle").setAttribute("aria-expanded", String(isOpen));
  $("#menu-toggle").textContent = isOpen ? "✕" : "☰";
});

$$(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    $("#nav").classList.remove("open");
    $("#menu-toggle").setAttribute("aria-expanded", "false");
    $("#menu-toggle").textContent = "☰";
  });
});

// ========================================
// 12. ОФОРМЛЕНИЕ ЗАКАЗА — ДЕМО
// ========================================

$("#checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Сначала добавь товары в корзину");
    return;
  }

  const total = cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const lines = cart.map(item => {
    const product = getProduct(item.id);
    return product
      ? `${product.name} — ${item.size} × ${item.quantity}`
      : "";
  }).filter(Boolean);

  $("#info-modal-content").innerHTML = `
    <h2>ТВОЙ ЗАКАЗ</h2>
    <p>Проверь выбранные товары:</p>
    <ul>${lines.map(line => `<li>${line}</li>`).join("")}</ul>
    <p><strong style="color:#d8ff36">Итого: ${formatPrice(total)}</strong></p>
    <p style="margin-top:15px">
      Это демонстрационная версия магазина. Реальная оплата,
      отправка заказа и ввод платёжных данных пока не подключены.
    </p>
    <button class="btn btn-primary" id="demo-order-confirm" style="margin-top:20px">
      ПОДТВЕРДИТЬ ДЕМО-ЗАКАЗ
    </button>
  `;

  openModal(infoModal);
});

$("#info-modal-content").addEventListener("click", event => {
  if (!event.target.closest("#demo-order-confirm")) return;

  cart = [];
  saveState();
  updateCounters();
  renderCart();
  closeAllPanels();

  showToast("Демо-заказ оформлен! Настоящая покупка не совершалась.");
});

// ========================================
// 13. ПОДПИСКА НА НОВОСТИ — ДЕМО
// ========================================

$("#newsletter-form").addEventListener("submit", event => {
  event.preventDefault();

  const emailInput = $("#newsletter-email");
  const email = emailInput.value.trim();

  if (!emailInput.checkValidity() || !email) {
    emailInput.reportValidity();
    return;
  }

  showToast("Демо: подписка принята для " + email);
  emailInput.value = "";
});

// ========================================
// 14. ИНФОРМАЦИОННЫЕ ОКНА
// ========================================

function showInfo(title, content) {
  $("#info-modal-content").innerHTML = `
    <h2>${title}</h2>
    ${content}
  `;

  openModal(infoModal);
}

$("#delivery-link").addEventListener("click", event => {
  event.preventDefault();

  showInfo("ДОСТАВКА И ВОЗВРАТ", `
    <p>Условия доставки в этой демонстрационной версии являются примерными.</p>
    <ul>
      <li>Доставка по Казахстану — условия уточняются.</li>
      <li>Стоимость доставки рассчитывается отдельно.</li>
      <li>Условия возврата необходимо согласовать перед запуском магазина.</li>
    </ul>
  `);
});

$("#size-link").addEventListener("click", event => {
  event.preventDefault();

  showInfo("РАЗМЕРНАЯ СЕТКА", `
    <p>Примерная таблица размеров для одежды:</p>
    <ul>
      <li>S — маленький размер</li>
      <li>M — средний размер</li>
      <li>L — большой размер</li>
      <li>XL — очень большой размер</li>
    </ul>
    <p>Точные параметры в сантиметрах следует указать после проверки размеров производителя.</p>
  `);
});

// ========================================
// 15. АНИМАЦИЯ ПРИ ПРОКРУТКЕ
// ========================================

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  $$(".reveal").forEach(element => {
    revealObserver.observe(element);
  });
} else {
  $$(".reveal").forEach(element => {
    element.classList.add("visible");
  });
}

// ========================================
// 16. ЗАПУСК МАГАЗИНА
// ========================================

renderProducts();
renderCart();
renderFavorites();
updateCounters();

console.log("URBAN store is ready.");
