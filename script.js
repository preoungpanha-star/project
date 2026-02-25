// script.js
// Handles menu rendering, cart operations, form validation, and Telegram integration

// ==== Menu Data ==== //
const menuData = [
  // Hot Coffee
  {
    id: 1,
    category: "Hot Coffee",
    name: "Espresso",
    price: 2.5,
    img: "https://via.placeholder.com/300x150?text=Espresso"
  },
  {
    id: 2,
    category: "Hot Coffee",
    name: "Cappuccino",
    price: 3.5,
    img: "https://via.placeholder.com/300x150?text=Cappuccino"
  },
  {
    id: 3,
    category: "Hot Coffee",
    name: "Latte",
    price: 4.0,
    img: "https://via.placeholder.com/300x150?text=Latte"
  },
  // Iced Coffee
  {
    id: 4,
    category: "Iced Coffee",
    name: "Iced Americano",
    price: 3.0,
    img: "https://via.placeholder.com/300x150?text=Iced+Americano"
  },
  {
    id: 5,
    category: "Iced Coffee",
    name: "Iced Latte",
    price: 4.5,
    img: "https://via.placeholder.com/300x150?text=Iced+Latte"
  },
  // Desserts
  {
    id: 6,
    category: "Desserts",
    name: "Chocolate Cake",
    price: 5.0,
    img: "https://via.placeholder.com/300x150?text=Chocolate+Cake"
  },
  {
    id: 7,
    category: "Desserts",
    name: "Cheesecake",
    price: 5.5,
    img: "https://via.placeholder.com/300x150?text=Cheesecake"
  }
];

// ==== State ==== //
let cart = {};

// ==== Helper Functions ==== //
function formatPrice(val) {
  return val.toFixed(2);
}

function renderCategories() {
  const categoriesDiv = document.getElementById("categories");
  const uniqueCategories = [...new Set(menuData.map(item => item.category))];
  uniqueCategories.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.className = "category-btn";
    btn.addEventListener("click", () => renderMenuItems(cat));
    categoriesDiv.appendChild(btn);
  });
}

function renderMenuItems(selectedCategory) {
  const itemsDiv = document.getElementById("menu-items");
  itemsDiv.innerHTML = ""; // clear
  const filtered = menuData.filter(item => item.category === selectedCategory);
  filtered.forEach(item => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${item.img}" alt="${item.name}" />
      <div class="card-content">
        <h3>${item.name}</h3>
        <div class="price">$${formatPrice(item.price)}</div>
        <button data-id="${item.id}">Add to Cart</button>
      </div>
    `;
    itemsDiv.appendChild(card);
    const btn = card.querySelector("button");
    btn.addEventListener("click", () => addToCart(item.id));
  });
}

function addToCart(itemId) {
  if (cart[itemId]) {
    cart[itemId].quantity += 1;
  } else {
    const item = menuData.find(i => i.id === itemId);
    cart[itemId] = { ...item, quantity: 1 };
  }
  updateCartDisplay();
}

function removeFromCart(itemId) {
  delete cart[itemId];
  updateCartDisplay();
}

function changeQuantity(itemId, delta) {
  const entry = cart[itemId];
  if (!entry) return;
  entry.quantity += delta;
  if (entry.quantity <= 0) {
    removeFromCart(itemId);
  } else {
    updateCartDisplay();
  }
}

function updateCartDisplay() {
  const cartList = document.getElementById("cart-items");
  cartList.innerHTML = "";
  let total = 0;
  Object.values(cart).forEach(entry => {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <span>${entry.name} ($${formatPrice(entry.price)})</span>
      <div>
        <button class="decrease" data-id="${entry.id}">-</button>
        <span class="qty">${entry.quantity}</span>
        <button class="increase" data-id="${entry.id}">+</button>
        <button class="remove" data-id="${entry.id}">✖</button>
      </div>
    `;
    cartList.appendChild(li);
    total += entry.price * entry.quantity;
  });
  document.getElementById("cart-total").textContent = formatPrice(total);

  // Attach listeners for quantity buttons
  cartList.querySelectorAll(".increase").forEach(btn => {
    btn.addEventListener("click", () => changeQuantity(parseInt(btn.dataset.id), 1));
  });
  cartList.querySelectorAll(".decrease").forEach(btn => {
    btn.addEventListener("click", () => changeQuantity(parseInt(btn.dataset.id), -1));
  });
  cartList.querySelectorAll(".remove").forEach(btn => {
    btn.addEventListener("click", () => removeFromCart(parseInt(btn.dataset.id)));
  });
}

function validateForm() {
  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const table = document.getElementById("customer-table").value.trim();
  if (!name || !phone || !table) {
    alert("Please fill in all required fields.");
    return false;
  }
  return { name, phone, table };
}

function buildOrderMessage(formData) {
  let lines = [];
  lines.push(`*Customer:* ${formData.name}`);
  lines.push(`*Phone:* ${formData.phone}`);
  lines.push(`*Table/Pickup:* ${formData.table}`);
  const notes = document.getElementById("customer-notes").value.trim();
  if (notes) lines.push(`*Notes:* ${notes}`);
  lines.push("*Ordered Items:*\n");
  Object.values(cart).forEach(entry => {
    lines.push(`- ${entry.name} x${entry.quantity} = $${formatPrice(entry.price * entry.quantity)}`);
  });
  const total = document.getElementById("cart-total").textContent;
  lines.push(`\n*Total:* $${total}`);
  return lines.join("\n");
}

function sendToTelegram(message) {
  const token = "8673484511:AAEwgQ35dAURvsC4UqtkjDCawR0jw9Hv3Q0";
  const chatId = "-5218340905";
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const payload = {
    chat_id: chatId,
    text: message,
    parse_mode: "Markdown"
  };
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
    .then(res => res.json())
    .then(data => {
      if (data.ok) {
        showSuccessPopup();
      } else {
        console.error("Telegram error", data);
        alert("Failed to send order. Please try again later.");
      }
    })
    .catch(err => {
      console.error(err);
      alert("Network error while sending order.");
    });
}

function showSuccessPopup() {
  const popup = document.getElementById("success-popup");
  popup.classList.remove("hidden");
}

function closePopup() {
  const popup = document.getElementById("success-popup");
  popup.classList.add("hidden");
  // Reset cart and form for next order
  cart = {};
  updateCartDisplay();
  document.getElementById("order-form").reset();
}

// ==== Event Listeners ==== //
document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  // Show first category by default
  const firstCat = menuData[0].category;
  renderMenuItems(firstCat);

  document.getElementById("order-form").addEventListener("submit", e => {
    e.preventDefault();
    if (Object.keys(cart).length === 0) {
      alert("Your cart is empty.");
      return;
    }
    const formData = validateForm();
    if (!formData) return;
    const message = buildOrderMessage(formData);
    sendToTelegram(message);
  });

  document.getElementById("close-popup").addEventListener("click", closePopup);
});

// End of script.js
