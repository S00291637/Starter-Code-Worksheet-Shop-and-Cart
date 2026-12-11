# Bean & Brew — Specialty Coffee & Brewing Gear

A responsive, mobile-first e-commerce prototype built with **Node.js**, **Express 5**, **Handlebars (`express-handlebars`)**, **Bootstrap 5.3**, and **Vanilla JavaScript (`localStorage`)** for the *Web Design & Development* module (ATU Sligo, 2026).

## Features

- **Storefront & Catalogue:** Home page (`/`), full 10-product shop (`/shop`), individual product pages (`/product/:id`), and custom `404` page.
- **Persistent Shopping Cart:** Client-side cart (`/cart`) stored in browser `localStorage`, synced with live prices from `/api/products`, and surviving page reloads.
- **Safe Demo Checkout:** Delivery address form and simulated payment options (`Pay on Delivery` / `Demo Invoice`) on `/checkout` with live order summary and cart reset. **No real payment card details are ever requested.**
- **Prototype User Forms & Info Pages:** Accessible `Login` (`/login`), `Register` (`/register`), `About Us` (`/about`), and `Contact` (`/contact`) pages using semantic `<fieldset>`/`<legend>`, explicit `<label for>`, and `aria-describedby`.
- **Responsive Design & Performance:** Mobile-first squared-notebook CSS theme using `:root` custom properties, `<picture>` art direction and WebP/JPG fallback, `srcset`/`sizes`, `defer` script loading, and minified CSS/JS served from `public/dist/`.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)

## Installation & Usage

1. Clone the repository and open the project folder:
   ```bash
   git clone https://github.com/S00291637/Starter-Code-Worksheet-Shop-and-Cart.git
   cd Starter-Code-Worksheet-Shop-and-Cart
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Rebuild minified CSS and JavaScript into `public/dist/`:
   ```bash
   npm run build
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000` in your browser.

## Prototype Test Credentials

To test the prototype sign-in form at `/login`:

- **Email:** `barista@beanandbrew.ie`
- **Password:** `Coffee2026!`

You can also create a new prototype account at `/register` and sign in with it while the server is running.

## Project Structure

```text
├── app.js                 # Express server, Handlebars setup, and routes
├── data/
│   └── products.json      # 10-item coffee and brewing equipment catalogue
├── public/
│   ├── css/styles.css     # Readable CSS source with :root custom properties
│   ├── js/cart.js         # Readable client-side cart and checkout JS source
│   ├── dist/              # Minified CSS and JS served to the browser
│   ├── images/            # Responsive WebP + JPG illustrations (products, hero, about)
│   └── favicon.svg        # Custom coffee cup favicon
└── views/
    ├── layouts/default.hbs
    ├── partials/          # _head, _nav, _footer, _productCard
    └── *.hbs              # index, shop, product, cart, checkout, about, contact, login, register, 404
```

## Author

Vladyslav Meshcheriakov (`S00291637`) — Atlantic Technological University (ATU Sligo), 2026.
