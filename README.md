# Kanchkriti (कांस्कृति)

React + Node.js starter for the Kanchkriti handcrafted mosaic art store.

## Brand source

The project was initially empty except for the supplied PDFs. The original PDFs are preserved in `client/public/assets/brand/`, and the first product/hero image set is made from page captures of those PDFs. The visual system follows the source: walnut brown, warm gold, cream paper, and vivid mosaic teal/red/green.

## Run locally

1. Install Node.js 20+ (npm is included).
2. Run `npm install` from the project root.
3. Copy `client/.env.example` to `client/.env` for browser-safe values.
4. Copy `server/.env.example` to `server/.env` for secrets; never put Razorpay secret, SMTP password, JWT secret, or database credentials in `client/.env`.
5. Run `npm run dev`.
6. Open `http://localhost:5173`.

## Current first version

- Responsive React home, catalogue, product detail, cart, about and contact flows.
- Search, category filtering and sorting.
- Cart quantity management and authenticated-checkout entry point.
- OTP UI and rate-limited API boundary.
- Secure Node API baseline with Helmet, CORS and environment-only secrets.
- Razorpay order/webhook API boundaries that remain disabled until keys and a database adapter are configured.
- Explicit placeholders for missing company contact/team data and missing product prices; no unconfirmed facts are invented.

## Production follow-up

The supplied PDFs do not include confirmed prices, stock counts, administrator phone, SMTP credentials, or database connection details. Before production checkout, add PostgreSQL/Prisma (Users, Admins, Products, Categories, ProductImages, ProductVideos, Carts, CartItems, Addresses, Orders, OrderItems, Payments, OTPVerifications), Argon2 password hashing, session storage, signed Razorpay verification, object storage uploads, and an admin-only RBAC router. The server intentionally returns `501` for those unconfigured persistence operations instead of pretending to process orders.
