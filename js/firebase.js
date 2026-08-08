// ---------------------------------------------------------------------------
// Firebase initialization shared by the order page and admin page.
// Loads the Firebase modular SDK from the official CDN (no build step needed).
// ---------------------------------------------------------------------------

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

let db = null;

// Initialize once, lazily. Returns the Firestore instance, or null if the
// config hasn't been filled in yet.
export function getDb() {
  if (!isFirebaseConfigured()) return null;
  if (!db) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
  return db;
}

// Re-export the Firestore helpers so other files import from one place.
export {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  serverTimestamp,
  isFirebaseConfigured,
};
