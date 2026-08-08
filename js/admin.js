// ---------------------------------------------------------------------------
// Admin dashboard: listen to Firestore in real time, show orders as they come
// in, and NOTIFY (sound + browser pop-up) so you don't miss one at the booth.
// ---------------------------------------------------------------------------

import {
  getDb,
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  isFirebaseConfigured,
} from "./firebase.js";
import { ORDERS_COLLECTION as ORDERS } from "./firebase-config.js";

const ordersEl = document.getElementById("orders");
const emptyEl = document.getElementById("orders-empty");
const connStatus = document.getElementById("conn-status");
const setupWarning = document.getElementById("setup-warning");
const soundToggle = document.getElementById("sound-toggle");
const notifyToggle = document.getElementById("notify-toggle");

const statNew = document.getElementById("stat-new");
const statReady = document.getElementById("stat-ready");
const statDone = document.getElementById("stat-done");
const statRevenue = document.getElementById("stat-revenue");

let soundOn = true;
let firstSnapshot = true;
const money = (n) => `$${Number(n || 0).toFixed(2)}`;

// ---- Notifications ---------------------------------------------------------
soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  soundToggle.textContent = soundOn ? "🔔 Sound on" : "🔕 Sound off";
  soundToggle.setAttribute("aria-pressed", String(soundOn));
  if (soundOn) beep(); // also unlocks audio on iOS via user gesture
});

notifyToggle.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    notifyToggle.textContent = "Pop-ups unsupported";
    notifyToggle.disabled = true;
    return;
  }
  const perm = await Notification.requestPermission();
  notifyToggle.textContent =
    perm === "granted" ? "🔔 Pop-ups on" : "🔕 Pop-ups blocked";
  notifyToggle.disabled = perm === "granted";
});

// Simple beep using the Web Audio API — no audio file needed.
let audioCtx = null;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = [880, 1180];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const t = audioCtx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  } catch (e) {
    /* ignore — audio not available */
  }
}

function popup(order) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const count = (order.items || []).reduce((n, i) => n + i.qty, 0);
  new Notification("🍕 New pizza fritta order!", {
    body: `${order.customerName || "Someone"} — ${count} item(s), ${money(order.total)} (cash)`,
    tag: "new-order",
  });
}

// ---- Render ----------------------------------------------------------------
const STATUSES = ["new", "ready", "done"];
const STATUS_LABEL = { new: "New", ready: "Ready", done: "Picked up" };

function renderOrders(docs) {
  ordersEl.querySelectorAll(".order-card").forEach((n) => n.remove());

  let counts = { new: 0, ready: 0, done: 0 };
  let revenue = 0;

  if (docs.length === 0) {
    emptyEl.hidden = false;
  } else {
    emptyEl.hidden = true;
  }

  for (const d of docs) {
    const o = d.data;
    const status = STATUSES.includes(o.status) ? o.status : "new";
    counts[status] = (counts[status] || 0) + 1;
    if (status !== "done") revenue += Number(o.total || 0);

    const card = document.createElement("article");
    card.className = `order-card status-${status}`;

    const itemsHtml = (o.items || [])
      .map((i) => `<li><span>${i.qty}× ${escapeHtml(i.name)}</span><span>${money(i.price * i.qty)}</span></li>`)
      .join("");

    const time = formatTime(o.createdAt);

    card.innerHTML = `
      <div class="order-top">
        <div>
          <span class="order-name">${escapeHtml(o.customerName || "—")}</span>
          <span class="order-status-badge badge-${status}">${STATUS_LABEL[status]}</span>
        </div>
        <span class="order-time">${time}</span>
      </div>
      <a class="order-phone" href="tel:${encodeURIComponent(o.phone || "")}">📞 ${escapeHtml(o.phone || "—")}</a>
      <div class="order-pickup">🕒 Pickup: <strong>${escapeHtml(o.pickupTime || "ASAP")}</strong></div>
      <ul class="order-items">${itemsHtml}</ul>
      ${o.notes ? `<div class="order-notes">📝 ${escapeHtml(o.notes)}</div>` : ""}
      <div class="order-bottom">
        <span class="order-total">${money(o.total)} <span class="cash-tag">💵 cash</span></span>
        <div class="order-actions"></div>
      </div>
    `;

    const actions = card.querySelector(".order-actions");
    if (status === "new") actions.appendChild(makeBtn("Mark Ready", () => setStatus(d.id, "ready")));
    if (status === "ready") actions.appendChild(makeBtn("Picked Up", () => setStatus(d.id, "done")));
    if (status === "done") actions.appendChild(makeBtn("Reopen", () => setStatus(d.id, "new"), true));

    ordersEl.appendChild(card);
  }

  statNew.textContent = counts.new;
  statReady.textContent = counts.ready;
  statDone.textContent = counts.done;
  statRevenue.textContent = money(revenue).replace(".00", "");
}

function makeBtn(label, onClick, ghost = false) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = ghost ? "ghost-btn small" : "action-btn";
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

async function setStatus(id, status) {
  try {
    const db = getDb();
    await updateDoc(doc(db, ORDERS, id), { status });
  } catch (e) {
    console.error("Could not update order:", e);
    alert("Couldn't update that order. Check your connection.");
  }
}

function formatTime(ts) {
  try {
    const date = ts && ts.toDate ? ts.toDate() : null;
    if (!date) return "just now";
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch {
    return "";
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// ---- Live connection -------------------------------------------------------
function start() {
  if (!isFirebaseConfigured()) {
    setupWarning.hidden = false;
    connStatus.textContent = "Not connected";
    connStatus.classList.add("offline");
    emptyEl.hidden = true;
    return;
  }

  const db = getDb();
  const q = query(collection(db, ORDERS), orderBy("createdAt", "desc"));

  onSnapshot(
    q,
    (snap) => {
      connStatus.textContent = "● Live";
      connStatus.classList.remove("offline");
      connStatus.classList.add("online");

      // Notify on newly added orders (skip the very first load).
      if (!firstSnapshot) {
        snap.docChanges().forEach((change) => {
          if (change.type === "added") {
            if (soundOn) beep();
            popup(change.doc.data());
          }
        });
      }
      firstSnapshot = false;

      const docs = snap.docs.map((d) => ({ id: d.id, data: d.data() }));
      renderOrders(docs);
    },
    (err) => {
      console.error("Firestore listener error:", err);
      connStatus.textContent = "Connection error";
      connStatus.classList.add("offline");
    }
  );
}

start();
