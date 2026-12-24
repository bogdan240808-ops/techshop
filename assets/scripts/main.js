/* ==========================================================================
   TechShop — логіка інтернет-магазину (лабораторні 9–15)
   ========================================================================== */

const API_URL = "https://fakestoreapi.com/products?limit=8";

/** Усі товари, отримані з API */
let globalStoreProducts = [];

/** Кошик: масив об'єктів { ...product, quantity } */
let cart = [];

/** Улюблені товари */
let favorites = [];

/**
 * Додаткові демонстраційні товари (локальні).
 * Вони додаються до товарів, отриманих із FakeStoreAPI, щоб каталог
 * було можливо показати більше ніж 8 позицій.
 */
const extraProducts = [
  {
    id: 901,
    title: "Колонка SoundBox",
    price: 1499,
    category: "audio",
    image: "assets/img/ser.jpg",
    description: "Компактна колонка з Bluetooth",
  },
  {
    id: 902,
    title: "Веб-камера ClearCam",
    price: 3499,
    category: "electronics",
    image: "assets/img/ima.jpg",
    description: "Веб-камера 1080p для онлайн-занять",
  },
  {
    id: 903,
    title: "Мікрофон StreamMic",
    price: 899,
    category: "audio",
    image: "assets/img/mag.jpg",
    description: "Мікрофон для стрімінгу та дзвінків",
  },
  {
    id: 904,
    title: "Миша Pulse",
    price: 599,
    category: "accessories",
    image: "assets/img/ges.jpg",
    description: "Компактна бездротова миша",
  },
];

/* ------------------------------ DOM-елементи ------------------------------ */

const productsGrid = document.querySelector(".products-grid");
const loader = document.getElementById("loader");
const cartOverlay = document.getElementById("cartOverlay");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalSum = document.getElementById("cartTotalSum");
const cartCountBadge = document.getElementById("cartCountBadge");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const searchInput = document.getElementById("searchInput");
const searchResultCount = document.getElementById("searchResultCount");
const favoritesZone = document.getElementById("favoritesZone");
const favoritesList = document.getElementById("favoritesList");
const orderForm = document.getElementById("checkoutOrderForm");

/* ----------------------------- Рендеринг товарів ---------------------------- */

/**
 * Рендерить масив товарів у сітку .products-grid.
 * Використовує map() + join('') для побудови HTML-рядка.
 */
function renderProducts(products) {
  if (!products || products.length === 0) {
    productsGrid.innerHTML = '<p class="cart-empty">Товарів не знайдено</p>';
    return;
  }

  productsGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card" draggable="true" data-id="${product.id}">
          <img src="${product.image}" alt="${product.title}" draggable="false">
          <h3>${product.title}</h3>
          <p class="price">$${Number(product.price).toFixed(2)}</p>
          <button type="button" class="btn btn-buy" data-id="${product.id}">Купити</button>
        </article>
      `
    )
    .join("");
}

/* ------------------------------ Завантаження ------------------------------- */

/**
 * Справжній запит до FakeStoreAPI (ЛР 13).
 */
async function fetchProductsFromAPI() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status}`);
    }

    const products = await response.json();
    return products;
  } catch (error) {
    console.error("Помилка завантаження товарів:", error.message);
    throw error;
  }
}

async function initShop() {
  loader.classList.remove("hidden");
  productsGrid.innerHTML = "";

  try {
    // Для демонстрації ЛР 11 розкоментуйте рядок нижче:
    // const data = await fetchProducts();
    const data = await fetchProductsFromAPI();
    globalStoreProducts = [...data, ...extraProducts];
    loader.classList.add("hidden");
    renderProducts(globalStoreProducts);
  } catch (error) {
    loader.classList.add("hidden");
    productsGrid.innerHTML = `<p class="cart-empty">Помилка мережі: ${error.message}</p>`;
  }
}

/* -------------------------------- Кошик ----------------------------------- */

function calculateTotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function addToCart(product) {
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateUI();
}

function changeQuantity(id, delta) {
  const item = cart.find((cartItem) => cartItem.id === id);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.id !== id);
  }

  updateUI();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateUI();
}

/**
 * Оновлює бейджі кількості/вартості та список у модальному вікні.
 * Повертає підсумкову суму.
 */
function updateCartSummary() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartCountBadge) cartCountBadge.textContent = totalItems;
  if (cartTotalSum) cartTotalSum.textContent = subtotal.toFixed(2);

  renderCartItems();

  return subtotal;
}

function updateUI() {
  updateCartSummary();
}

function renderCartItems() {
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Кошик порожній.</p>';
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.title}">
          <div>
            <p class="cart-item-title">${item.title}</p>
            <p class="cart-item-price">$${Number(item.price).toFixed(2)} × ${item.quantity}</p>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Зменшити кількість">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button type="button" class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Збільшити кількість">+</button>
            <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Видалити">&times;</button>
          </div>
        </div>
      `
    )
    .join("");
}

/* -------------------------- Події кошика / модалка ------------------------- */

productsGrid.addEventListener("click", (event) => {
  const buyButton = event.target.closest(".btn-buy");
  if (!buyButton) return;

  const productId = Number(buyButton.dataset.id);
  const product = globalStoreProducts.find((item) => item.id === productId);
  if (product) addToCart(product);
});

cartItemsContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeFromCart(id);
});

function openCartModal() {
  cartOverlay.classList.remove("hidden");
  updateCartSummary();
}

function closeCartModal() {
  cartOverlay.classList.add("hidden");
}

openCartBtn.addEventListener("click", openCartModal);
closeCartBtn.addEventListener("click", closeCartModal);

cartOverlay.addEventListener("click", (event) => {
  if (event.target === cartOverlay) closeCartModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartOverlay.classList.contains("hidden")) {
    closeCartModal();
  }
});

/* ---------------------------- Drag-and-drop -------------------------------- */

productsGrid.addEventListener("dragstart", (event) => {
  const card = event.target.closest(".product-card");
  if (!card) return;

  event.dataTransfer.setData("text/plain", card.dataset.id);
  event.dataTransfer.effectAllowed = "copy";
  card.classList.add("dragging");
});

productsGrid.addEventListener("dragend", (event) => {
  const card = event.target.closest(".product-card");
  if (card) card.classList.remove("dragging");
});

favoritesZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  favoritesZone.classList.add("drag-over");
});

favoritesZone.addEventListener("dragleave", () => {
  favoritesZone.classList.remove("drag-over");
});

favoritesZone.addEventListener("drop", (event) => {
  event.preventDefault();
  favoritesZone.classList.remove("drag-over");

  const productId = Number(event.dataTransfer.getData("text/plain"));
  const product = globalStoreProducts.find((item) => item.id === productId);

  if (!product) return;
  if (favorites.some((item) => item.id === product.id)) return;

  favorites.push(product);
  renderFavorites();
});

favoritesList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-fav]");
  if (!button) return;

  const id = Number(button.dataset.removeFav);
  favorites = favorites.filter((item) => item.id !== id);
  renderFavorites();
});

function renderFavorites() {
  if (favorites.length === 0) {
    favoritesList.innerHTML = '<p class="favorites-empty">Поки порожньо</p>';
    return;
  }

  favoritesList.innerHTML = favorites
    .map(
      (item) => `
        <div class="fav-item">
          <span>${item.title}</span>
          <button type="button" class="remove-fav" data-remove-fav="${item.id}" aria-label="Прибрати з улюблених">&times;</button>
        </div>
      `
    )
    .join("");
}

/* -------------------------------- Пошук ------------------------------------ */

searchInput.addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();

  const matchedProducts = globalStoreProducts.filter((product) =>
    product.title.toLowerCase().includes(query)
  );

  searchResultCount.textContent =
    query.length > 0 ? `Знайдено товарів: ${matchedProducts.length}` : "";

  renderProducts(matchedProducts);
});

/* ---------------------------- Валідація форми ------------------------------- */

function validateCheckoutForm(name, phone, email) {
  let isValid = true;

  document.getElementById("nameError").textContent = "";
  document.getElementById("phoneError").textContent = "";
  document.getElementById("emailError").textContent = "";

  const words = name.split(/\s+/).filter(Boolean);
  if (words.length < 2 || name.length < 5) {
    document.getElementById("nameError").textContent =
      "Введіть повне ім'я та прізвище (щонайменше 2 слова).";
    isValid = false;
  }

  const phonePattern = /^\+?380\d{9}$/;
  if (!phonePattern.test(phone)) {
    document.getElementById("phoneError").textContent =
      "Введіть коректний номер у форматі +380XXXXXXXXX.";
    isValid = false;
  }

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailPattern.test(email)) {
    document.getElementById("emailError").textContent =
      "Введіть дійсну поштову адресу (наприклад, user@mail.com).";
    isValid = false;
  }

  return isValid;
}

function completeCheckoutProcess(name, phone, email, promo) {
  if (cart.length === 0) {
    alert("Ваш кошик порожній! Спочатку додайте товари до кошика.");
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discountPercent = 0;
  if (promo === "SALE10") {
    discountPercent = 10;
  }

  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const finalAmount = Math.max(0, subtotal - discountAmount);

  const orderData = {
    customer: { name, phone, email },
    items: cart.map((item) => ({
      id: item.id,
      title: item.title,
      quantity: item.quantity,
      price: item.price,
      cost: Number((item.price * item.quantity).toFixed(2)),
    })),
    promoCode: promo || null,
    discountAmount,
    totalToPay: Number(finalAmount.toFixed(2)),
    createdAt: new Date().toISOString(),
  };

  console.log("Замовлення сформовано (JSON Payload):", orderData);
  alert(`Дякуємо, ${name}! Замовлення на суму ${finalAmount.toFixed(2)} $ успішно прийнято.`);

  cart = [];
  updateCartSummary();
  orderForm.reset();
  closeCartModal();
}

if (orderForm) {
  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(orderForm);

    const rawName = formData.get("clientName") || "";
    const rawPhone = formData.get("clientPhone") || "";
    const rawEmail = formData.get("clientEmail") || "";
    const rawPromo = formData.get("orderPromo") || "";

    const cleanName = rawName.trim().replace(/\s+/g, " ");
    const cleanPhone = rawPhone.replace(/[\s()\-]/g, "");
    const cleanEmail = rawEmail.trim().toLowerCase();
    const cleanPromo = rawPromo.trim().toUpperCase();

    if (!validateCheckoutForm(cleanName, cleanPhone, cleanEmail)) {
      return;
    }

    completeCheckoutProcess(cleanName, cleanPhone, cleanEmail, cleanPromo);
  });
}

/* -------------------------------- Запуск ----------------------------------- */

initShop();