// ---------------------------------------------------------------------------
// FIREBASE CONFIG — paste your project's config here.
//
// 👉 How to get this (takes ~5 minutes, see README.md for pictures/steps):
//   1. Go to https://console.firebase.google.com and create a project
//      (name it anything, e.g. "st-roch-pizza-fritta").
//   2. In the project, click the </> "Web" icon to register a web app.
//   3. Firebase shows you a "firebaseConfig" object — copy those values
//      into the object below, replacing the "PASTE_..." placeholders.
//   4. In the left menu open "Build → Firestore Database" and click
//      "Create database" (start in *production mode* is fine — we set
//      the security rules for you in firestore.rules).
//
// That's it. Once these values are filled in, orders will flow into
// Firestore and show up live on the admin page (admin.html).
// ---------------------------------------------------------------------------

export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID",
};

// The Firestore collection where orders are stored. No need to change this.
export const ORDERS_COLLECTION = "orders";

// Returns true only when the config above has real values (not placeholders).
// The app uses this to show a friendly "not set up yet" message instead of
// crashing before you've added your Firebase project.
export function isFirebaseConfigured() {
  return Object.values(firebaseConfig).every(
    (v) => typeof v === "string" && v && !v.startsWith("PASTE_")
  );
}
