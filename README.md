# 🍕 Pizza Fritta Orders — St. Roch Feast, Greenwich CT

A simple, phone-friendly web app for taking **pizza fritta** orders at the
St. Roch Feast charity fair. Customers order from their phones; you get a
**live dashboard that beeps and pops up** every time a new order comes in.

- 💵 **Cash only** — reminders are shown at every step. Customers pay at pickup.
- 🛍️ **Pickup only** — no delivery, no card/online payments.
- 🔔 **Real-time alerts** — the dashboard notifies you the instant an order lands.
- 📱 Works on any phone, tablet, or laptop. No app store needed.

There is **no build step** and **no server to run** — it's plain HTML/CSS/JS
plus Firebase. Perfect for hosting free on GitHub Pages.

---

## What's in here

| File | What it is |
|------|------------|
| `index.html` | The **customer** ordering page. Share this link. |
| `admin.html` | Your **live orders dashboard**. Keep this open at the booth. |
| `js/menu.js` | The **menu** — edit prices/items here. |
| `js/firebase-config.js` | Where you paste your Firebase keys (the only setup step). |
| `firestore.rules` | Security rules for your database (copy into Firebase). |
| `css/styles.css` | Styling. |

---

## Setup — one time, ~5 minutes

You just need a free Firebase project so orders have somewhere to go and so
your dashboard can be notified.

### 1. Create a Firebase project
1. Go to **https://console.firebase.google.com** and sign in with a Google account.
2. Click **Add project**, give it a name (e.g. `st-roch-pizza-fritta`), and finish.
   (You can skip Google Analytics.)

### 2. Register a web app & copy the config
1. On the project home, click the **`</>`** (Web) icon.
2. Give it a nickname (e.g. `orders`), click **Register app**.
3. Firebase shows a `firebaseConfig = { ... }` block. **Copy those values.**
4. Open **`js/firebase-config.js`** in this repo and paste each value in,
   replacing the `PASTE_...` placeholders.

### 3. Turn on the database
1. In the left menu: **Build → Firestore Database → Create database**.
2. Choose a location near you (e.g. `us-east`) and continue.
   (Either "production" or "test" mode is fine — you'll set rules next.)

### 4. Add the security rules
1. In Firestore, open the **Rules** tab.
2. Delete what's there and paste the entire contents of **`firestore.rules`**.
3. Click **Publish**.

✅ **Done.** Open `index.html`, place a test order, and watch it appear on
`admin.html` with a beep.

---

## Putting it online (free, with GitHub Pages)

1. In this repo on GitHub: **Settings → Pages**.
2. Under "Build and deployment", set **Source = Deploy from a branch**,
   pick your branch and `/ (root)`, and **Save**.
3. After a minute you'll get two links:
   - **Customer ordering:** `https://<you>.github.io/<repo>/` → share this one.
   - **Your dashboard:** `https://<you>.github.io/<repo>/admin.html` → bookmark this.

> Tip: Make a QR code of the customer link and put it on the booth so people
> can scan and order.

---

## Using the dashboard at the booth 📋

Open **`admin.html`** on a phone or tablet and keep it on:
- New orders appear at the top instantly, with a **beep** 🔔.
- Tap **🔔 Sound on** once when you start (phones need one tap to allow sound).
- Tap **Enable pop-ups** to also get banner notifications.
- Move each order along: **Mark Ready → Picked Up**.
- The **Cash total 💵** tile tracks money you should be collecting.

---

## Editing the menu

Open **`js/menu.js`** and edit the `MENU` list — change names, prices, or add
items. Nothing else needs to change. Prices are plain dollar numbers, e.g.
`price: 8`.

---

## Getting notified when you're away from the dashboard (optional)

The dashboard already alerts you while it's open. If you also want a
**text/email** when an order arrives even with nothing open, that's an
optional add-on using a Firebase Cloud Function (requires enabling the free
"Blaze" pay-as-you-go plan — still $0 for this volume). Say the word and this
can be added; for a booth where someone is watching the tablet, the built-in
beep + pop-up is usually all you need.

---

## Locking it down (optional)

The default rules let anyone read the order list so the dashboard works with
zero login. For a weekend fair that's normally fine. To require a login for
the dashboard instead, enable **Firebase Authentication** and change the
`allow read`/`allow update` lines in `firestore.rules` to
`if request.auth != null`. Ask and this can be wired up with a simple login.

---

🇮🇹 *Grazie for supporting the St. Roch Feast!*
