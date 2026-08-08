// ---------------------------------------------------------------------------
// Customer ordering page logic: render menu, manage cart, submit to Firestore.
// ---------------------------------------------------------------------------

import { MENU, EVENT } from "./menu.js";
import {
  getDb,
  collection,
  addDoc,
  serverTimestamp,
  isFirebaseConfigured,
} from "./firebase.js";
import { ORDERS_COLLECTION as ORDERS } from "./firebase-config.js";

const cart = new Map(); // id -> quantity

const menuList = document.getElementById("menu-list");
const cartItems = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const submitBtn = document.getElementById("submit-btn");
const form = document.getElementById("order-form");
const formMsg = document.getElementById("form-msg");
const modal = document.getElementById("confirm-modal");
const modalBody = document.getElementById("confirm-body");
const modalClose = document.getElementById("modal-close");

const money = (n) => `$${n.toFixed(2)}`;
const itemById = (id) => MENU.find((m) => m.id === id);

// ---- Render the menu -------------------------------------------------------
function renderMenu() {
  menuList.innerHTML = "";
  for (const item of MENU) {
    const card = document.createElement("div");
    card.className = "menu-item";
    card.innerHTML = `
      <div class="menu-item-emoji" aria-hidden="true">${item.emoji}</div>
      <div class="menu-item-body">
        <div class="menu-item-head">
          <h3>${item.name}</h3>
          <span class="price">${money(item.price)}</span>
        </div>
        <p class="menu-item-desc">${item.description}</p>
      </div>
      <button type="button" class="add-btn" data-id="${item.id}" aria-label="Add ${item.name}">Add</button>
    `;
    menuList.appendChild(card);
  }
  menuList.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.id));
  });
}

// ---- Cart ------------------------------------------------------------------
function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
}

function setQty(id, qty) {
  if (qty <= 0) cart.delete(id);
  else cart.set(id, qty);
  renderCart();
}

function cartTotal() {
  let total = 0;
  for (const [id, qty] of cart) total += itemById(id).price * qty;
  return total;
}

function renderCart() {
  if (cart.size === 0) {
    cartItems.innerHTML = `<p class="cart-empty">Your order is empty. Add something tasty! 🍕</p>`;
  } else {
    cartItems.innerHTML = "";
    for (const [id, qty] of cart) {
      const item = itemById(id);
      const row = document.createElement("div");
      row.className = "cart-row";
      row.innerHTML = `
        <div class="cart-row-info">
          <span class="cart-row-name">${item.emoji} ${item.name}</span>
          <span class="cart-row-price">${money(item.price * qty)}</span>
        </div>
        <div class="qty">
          <button type="button" class="qty-btn" data-id="${id}" data-act="dec" aria-label="Remove one ${item.name}">−</button>
          <span class="qty-num" aria-label="Quantity">${qty}</span>
          <button type="button" class="qty-btn" data-id="${id}" data-act="inc" aria-label="Add one ${item.name}">+</button>
        </div>
      `;
      cartItems.appendChild(row);
    }
    cartItems.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const cur = cart.get(id) || 0;
        setQty(id, btn.dataset.act === "inc" ? cur + 1 : cur - 1);
      });
    });
  }
  cartTotalEl.textContent = money(cartTotal());
  updateSubmitState();
}

function updateSubmitState() {
  submitBtn.disabled = cart.size === 0;
}

// ---- Submit ----------------------------------------------------------------
function buildOrder() {
  const items = [];
  for (const [id, qty] of cart) {
    const item = itemById(id);
    items.push({ id, name: item.name, price: item.price, qty });
  }
  return {
    customerName: form.name.value.trim(),
    phone: form.phone.value.trim(),
    pickupTime: form.pickupTime.value.trim() || "ASAP",
    notes: form.notes.value.trim(),
    items,
    total: cartTotal(),
    paymentMethod: "cash",
    status: "new",
    event: EVENT.name,
    createdAt: serverTimestamp(),
  };
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formMsg.textContent = "";
  formMsg.className = "form-msg";

  if (cart.size === 0) return;
  if (!form.name.value.trim() || !form.phone.value.trim()) {
    formMsg.textContent = "Please add your name and phone number.";
    formMsg.classList.add("error");
    return;
  }

  const order = buildOrder();

  // If Firebase isn't set up yet, don't lose the order — show a clear message.
  if (!isFirebaseConfigured()) {
    console.warn("Firebase not configured. Order (not sent):", order);
    formMsg.innerHTML =
      "⚠️ Ordering isn't live yet — Firebase hasn't been set up. " +
      "(See README.md.) Your order was <em>not</em> submitted.";
    formMsg.classList.add("error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Placing order…";
  try {
    const db = getDb();
    await addDoc(collection(db, ORDERS), order);
    showConfirmation(order);
    resetOrder();
  } catch (err) {
    console.error("Failed to submit order:", err);
    formMsg.textContent =
      "Sorry — something went wrong sending your order. Please try again or order at the booth.";
    formMsg.classList.add("error");
    submitBtn.disabled = false;
  } finally {
    submitBtn.textContent = "Place Order";
  }
});

function showConfirmation(order) {
  const count = order.items.reduce((n, i) => n + i.qty, 0);
  modalBody.innerHTML =
    `Thanks, <strong>${escapeHtml(order.customerName)}</strong>! We got your order of ` +
    `<strong>${count}</strong> item${count === 1 ? "" : "s"} ` +
    `(<strong>${money(order.total)}</strong>). ` +
    `We'll have it ready at the ${EVENT.boothNote} for <strong>${escapeHtml(order.pickupTime)}</strong>.`;
  modal.hidden = false;
}

function resetOrder() {
  cart.clear();
  form.reset();
  renderCart();
  formMsg.textContent = "";
}

modalClose.addEventListener("click", () => {
  modal.hidden = true;
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.hidden = true;
});

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// ---- Init ------------------------------------------------------------------
renderMenu();
renderCart();
