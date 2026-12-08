# ShopKart — Full-Stack Next.js E-Commerce Web App

- **Live Deployment**: https://shopkart-ecomm-rho.vercel.app
- **GitHub Repository**: https://github.com/jaydipvaliya/E-commerce_web

ShopKart is a full-stack e-commerce platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**. It provides both a public customer **Storefront** and a role-protected **Admin Panel**.

---

## Features

### Storefront (User Side)
- **Catalog & Discovery**: Home page with featured products & new arrivals, `/products` with server-side search, sorting, pagination, and sidebar filters (category, subcategory, brand, price range), plus nested category routes (`/categories/[...slug]`).
- **Product Details**: Variant selector, quantity selector, stock indicators, wishlist toggle, verified-buyer reviews with star ratings, and related products streamed via Suspense.
- **Persistent Guest & Synced User Cart**: Zustand + `localStorage` for guests; automatic server merge (`PUT /api/cart` / `syncCartOnLoginAction`) upon login so guest items and DB items combine seamlessly without duplicates.
- **Wishlist**: Client-side wishlist store persisted in `localStorage` with `/wishlist` management page.
- **Checkout & Orders (COD)**: React Hook Form + Zod shipping form, server-computed totals and atomic stock decrement, order confirmation page, order status timeline, user cancellation (`PENDING` / `CONFIRMED`), and 7-day post-delivery return requests.
- **Verified Buyer Reviews**: Only users with a `DELIVERED` order for a product can submit, edit, or delete their review; product `rating` and `numReviews` recalculate automatically.

### Admin Panel (`/admin`, `ADMIN` role only)
- **Dashboard**: MongoDB aggregation-powered order counts, `RevenueEntry` ledger cards (Today, Yesterday, This Week, Last Week, This Month, Total Net Revenue), 7-day revenue bar chart, recent orders, and low-stock alerts (`stock <= 5`).
- **Orders Management**: Filterable tabs (defaulting to `PENDING`), search by order number or customer email, pagination, order detail view with full status history, and controlled transition buttons.
- **Products CRUD**: Searchable/filterable product table, React Hook Form + Zod Add/Edit forms, soft delete (`isActive: false`) when a product is referenced by existing orders, and on-demand ISR revalidation.
- **Users & Reviews**: Customer list with order counts and review moderation.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (`next-auth@beta`) with Credentials (bcrypt) + Google OAuth
- **Client State**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, `@hookform/resolvers`, Zod, Server Actions, Route Handlers

---

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   Required variables in `.env.local`:
   - `MONGODB_URI` — MongoDB connection string (local or MongoDB Atlas)
   - `AUTH_SECRET` — random 32+ character secret
   - `AUTH_URL` — e.g. `http://localhost:3000`
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — optional Google OAuth credentials
   - `NEXT_PUBLIC_STORE_NAME` — public storefront brand name (`ShopKart`)

3. **Seed the database**
   Imports initial products from `data/product.json` and creates test accounts:
   ```bash
   npm run seed
   ```

4. **Run locally**
   ```bash
   npm run dev
   ```

5. **Run checks & build**
   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## Test Accounts (Created by `npm run seed`)

| Role  | Email                  | Password    |
| ----- | ---------------------- | ----------- |
| Admin | `admin@shopkart.com`   | `Admin@123` |
| User  | `user@shopkart.com`    | `User@123`  |

---

## Order Status Transition Table

Defined once in `src/lib/order-status.ts` and enforced on both the server and UI:

| From               | To                 | Allowed Actor | Reason Required | Side Effects |
| ------------------ | ------------------ | ------------- | --------------- | ------------ |
| `PENDING`          | `CONFIRMED`        | Admin         | No              | Appends `statusHistory` |
| `PENDING`          | `REJECTED`         | Admin         | Yes             | Restores product stock |
| `PENDING`          | `CANCELLED`        | User / Admin  | Yes             | Restores product stock |
| `CONFIRMED`        | `SHIPPED`          | Admin         | No              | Appends `statusHistory` |
| `CONFIRMED`        | `REJECTED`         | Admin         | Yes             | Restores product stock |
| `CONFIRMED`        | `CANCELLED`        | User / Admin  | Yes             | Restores product stock |
| `SHIPPED`          | `DELIVERED`        | Admin         | No              | Sets `deliveredAt`, creates `SALE` `RevenueEntry` (`+total`) |
| `DELIVERED`        | `RETURN_REQUESTED` | User (≤ 7d)   | Yes             | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED`         | Admin         | Yes             | Restores product stock, creates `REFUND` `RevenueEntry` (`-total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | Admin         | Yes             | Appends `statusHistory` |

Terminal statuses (no further transitions): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Rules

Revenue is recorded as an immutable ledger in the `RevenueEntry` collection rather than inferred from mutable order statuses:
- **`DELIVERED`**: Inserts a `SALE` entry with `+order.total` (COD cash collected upon delivery).
- **`RETURNED`**: Inserts a `REFUND` entry with `-order.total`.
- **`PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`**: Record no revenue.
- Dashboard totals sum `RevenueEntry.amount` within local-timezone boundaries defined in `src/lib/date-ranges.ts` (Today, Yesterday, This Week starting Monday 00:00, and Last Week).

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist must persist across browser refreshes for guest shoppers (`persist` middleware backed by `localStorage`) and remain readable across disconnected components (Navbar badge, product cards, product detail actions, `/cart`, `/wishlist`).
- **Cart Sync for Logged-in Users**: For authenticated users, the MongoDB `Cart` document is the source of truth and `localStorage` acts as a local cache. On login (`LoginForm`, `SignupForm`, and `CartSyncBridge`), local cart items are pushed to `/api/cart` (`mode: "merge"`), merged with the user's DB cart (summing quantities per `productId + variant`, capped at stock, dropping inactive items), and saved back into Zustand. Every cart mutation while logged in persists to the DB; logout clears the local Zustand store while preserving the DB cart.
- **Why Local UI State Stays Local**: Ephemeral component state (selected variant pill, quantity stepper before adding, modal/dropdown open flags, search input draft, form pending/error state) lives in React `useState` / `useActionState` / React Hook Form because no sibling route needs it.
- **Why No Custom Context Provider for Cart/Wishlist**: Zustand stores are module-level hooks with external subscriptions, so components subscribe directly to slices without wrapping the React tree in extra state providers (only Auth.js `<SessionProvider>` and `<CartSyncBridge>` are mounted at root).
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**: Product catalog, inventory counts, prices, orders, and reviews live on the server and are queried fresh via Server Components, ISR, and Route Handlers. Checkout always re-reads DB cart product IDs and computes prices and stock checks on the server.
