// Client-side shopping cart stored in browser localStorage.
// Only product IDs and quantities are saved locally; prices and names come from /api/products.
// Клиентская корзина, сохраняемая в localStorage браузера.
// Локально хранятся только ID и количество; актуальные цены и названия подгружаются с /api/products.

const CART_KEY = 'cart';

// Build HTML markup for a single cart row on /cart
// Создаёт HTML-разметку для одной строки товара на странице /cart
function cartItemHTML(product, qty) {
  return `
    <li class="cart-item">
      <img src="${product.image}" alt="" width="80" height="60">
      <div class="cart-item-details">
        <a href="/product/${product.id}" class="fw-bold text-dark">${product.name}</a>
        <p class="mb-0 text-muted">${euro(product.price)} each</p>
      </div>
      <div class="d-flex align-items-center gap-2">
        <label for="qty-${product.id}" class="mb-0">Qty</label>
        <input type="number" id="qty-${product.id}" class="form-control form-control-sm"
               style="width: 4.5rem" min="1" max="99"
               value="${qty}" data-qty="${product.id}">
      </div>
      <p class="mb-0 fw-bold">${euro(product.price * qty)}</p>
      <button type="button" class="btn-sketch" data-remove="${product.id}">
        Remove <span class="visually-hidden">${product.name}</span>
      </button>
    </li>`;
}

// Build HTML markup for the cart total and action buttons
// Создаёт итоговую панель корзины с общей суммой и кнопками действий
function cartSummaryHTML(total) {
  return `
    <div class="cart-summary">
      <p class="mb-0 fs-5">Total: <strong>${euro(total)}</strong></p>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="btn-sketch" data-clear-cart>Clear Cart</button>
        <a href="/checkout" class="btn-sketch btn-sketch--dark">Proceed to Checkout &rarr;</a>
      </div>
    </div>`;
}

// Message displayed when the cart has no items
// Сообщение, которое показывается при пустой корзине
function emptyCartHTML() {
  return `
    <div class="sketch-panel">
      <p class="mb-3">Your cart is currently empty.</p>
      <a href="/shop" class="btn-sketch btn-sketch--accent">Browse the Shop &rarr;</a>
    </div>`;
}

// Read the cart array from localStorage (return an empty array if storage is empty or corrupted)
// Читаем массив корзины из localStorage (если данных нет или JSON сломан — возвращаем пустой массив)
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (error) {
    return [];
  }
}

// Save the updated cart to localStorage and refresh the header badge
// Сохраняем обновлённую корзину в localStorage и обновляем счётчик в шапке
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

// Add a product to the cart or increase its quantity if it is already there
// Добавляем товар в корзину или увеличиваем количество, если он уже добавлен
function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) {
    item.qty += qty;
  } else {
    cart.push({ id: id, qty: qty });
  }
  saveCart(cart);
}

// Update the quantity for an item that is already in the cart
// Обновляем количество для товара, который уже есть в корзине
function setQuantity(id, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) {
    item.qty = qty;
    saveCart(cart);
  }
}

// Remove one product completely from the cart
// Полностью удаляем выбранный товар из корзины
function removeFromCart(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
}

// Clear every item from the cart
// Очищаем всю корзину целиком
function clearCart() {
  saveCart([]);
}

// Count total item units across the whole cart (e.g. 2 coffees + 1 mug = 3)
// Считаем общее количество единиц товара в корзине (например, 2 кофе + 1 кружка = 3)
function cartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

// Format a number as euro currency (e.g. 12.5 -> "€12.50")
// Форматируем число в цену в евро (например, 12.5 -> "€12.50")
function euro(amount) {
  return '€' + Number(amount).toFixed(2);
}

// Write the current item count into every element with [data-cart-count]
// Записываем текущее количество товаров во все элементы с атрибутом [data-cart-count]
function updateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = cartCount();
  });
}

// Fetch the product list from /api/products and render the cart inside #cart-items
// Запрашиваем каталог с /api/products и отрисовываем корзину внутри #cart-items
async function renderCart() {
  const container = document.getElementById('cart-items');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = emptyCartHTML();
    return;
  }

  const response = await fetch('/api/products');
  const products = await response.json();

  let rows = '';
  let total = 0;
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    if (product) {
      rows += cartItemHTML(product, item.qty);
      total += product.price * item.qty;
    }
  });

  container.innerHTML = `<ul class="cart-list">${rows}</ul>` + cartSummaryHTML(total);
}

// Render the live order summary sidebar on /checkout using /api/products
// Отрисовываем сводку заказа на странице /checkout, подтягивая цены с /api/products
async function renderCheckoutSummary() {
  const summaryBox = document.getElementById('checkout-summary');
  if (!summaryBox) return;

  const cart = getCart();
  if (cart.length === 0) {
    summaryBox.innerHTML =
      '<p class="mb-3">Your cart is empty. Add items before placing a demo order.</p>' +
      '<a href="/shop" class="btn-sketch btn-sketch--accent">Go to Shop &rarr;</a>';
    return;
  }

  const response = await fetch('/api/products');
  const products = await response.json();

  let itemsHTML = '';
  let total = 0;
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    if (product) {
      const lineTotal = product.price * item.qty;
      total += lineTotal;
      itemsHTML += `<li class="d-flex justify-content-between py-2 border-bottom border-dark-subtle">
        <span>${product.name} &times; ${item.qty}</span>
        <strong>${euro(lineTotal)}</strong>
      </li>`;
    }
  });

  summaryBox.innerHTML = `
    <ul class="list-unstyled mb-3">${itemsHTML}</ul>
    <p class="d-flex justify-content-between fs-5 mb-0 pt-2">
      <span>Order Total</span>
      <strong>${euro(total)}</strong>
    </p>`;
}

// Handle demo checkout form submission: confirm order and clear localStorage cart
// Обрабатываем отправку формы демо-заказа: показываем подтверждение и очищаем корзину
function setupCheckoutForm() {
  const form = document.getElementById('checkout-form');
  const confirmation = document.getElementById('checkout-confirmation');
  const errorBox = document.getElementById('checkout-error');
  if (!form || !confirmation) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (getCart().length === 0) {
      if (errorBox) {
        errorBox.textContent = 'Your cart is empty. Please add at least one item before placing an order.';
        errorBox.classList.remove('d-none');
      }
      return;
    }

    const customerName = document.getElementById('checkout-name').value.trim();
    const deliveryCity = document.getElementById('checkout-city').value.trim();
    const chosenPayment = form.querySelector('input[name="paymentMethod"]:checked');
    const paymentLabel = chosenPayment ? chosenPayment.value : 'Pay on Delivery';

    // Empty the cart after placing the demo order and fill the confirmation text safely
    // Очищаем корзину после подтверждения демо-заказа и безопасно подставляем текст подтверждения
    clearCart();
    renderCheckoutSummary();
    if (errorBox) errorBox.classList.add('d-none');

    document.getElementById('confirm-name').textContent = customerName;
    document.getElementById('confirm-city').textContent = deliveryCity;
    document.getElementById('confirm-payment').textContent = paymentLabel;

    form.classList.add('d-none');
    confirmation.classList.remove('d-none');
    confirmation.focus();
  });
}

// Use one click listener on document to handle Add, Remove, and Clear buttons dynamically
// Один обработчик кликов на document (делегирование) для кнопок добавления, удаления и очистки
document.addEventListener('click', (event) => {
  const addButton = event.target.closest('[data-add-to-cart]');
  if (addButton) {
    const id = addButton.dataset.addToCart;
    addToCart(id);

    // Show confirmation text so both sighted users and screen readers (aria-live) get feedback
    // Выводим сообщение-подтверждение, которое также озвучит скринридер через aria-live
    const message =
      addButton.parentElement.querySelector('[data-cart-message]') ||
      document.querySelector('[data-cart-message]');
    if (message) {
      const card = addButton.closest('article');
      const heading = card ? card.querySelector('h1, h2') : null;
      const name = heading ? heading.textContent.trim() : 'Item';
      message.textContent = `Added ${name} to your cart!`;
    }
  }

  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
    renderCart();
  }

  const clearButton = event.target.closest('[data-clear-cart]');
  if (clearButton) {
    clearCart();
    renderCart();
  }
});

// Update totals when a quantity input changes and return keyboard focus to that input
// Пересчитываем сумму при изменении количества и возвращаем фокус клавиатуры в поле ввода
document.addEventListener('change', async (event) => {
  if (event.target.matches('[data-qty]')) {
    const id = event.target.dataset.qty;
    const qty = parseInt(event.target.value, 10);
    if (qty > 0) {
      setQuantity(id, qty);
    } else {
      removeFromCart(id);
    }
    await renderCart();
    const box = document.getElementById('qty-' + id);
    if (box) box.focus();
  }
});

// Run on page load to sync the navbar badge and initialize cart or checkout widgets
// Запускается при загрузке страницы: обновляет счётчик и инициализирует корзину или чекаут
updateCartCount();
if (document.getElementById('cart-items')) {
  renderCart();
}
if (document.getElementById('checkout-summary')) {
  renderCheckoutSummary();
  setupCheckoutForm();
}
