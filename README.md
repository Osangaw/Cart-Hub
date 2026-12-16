# CartHub — Multi-Vendor E-Commerce Marketplace

**CartHub** is a full-stack multi-vendor e-commerce platform built with React, Redux, Material-UI, and Paystack. Shoppers can browse products across verified independent storefronts in a single unified cart, while sellers manage their own inventory, storefront branding, and order fulfillment from a dedicated Seller Studio.

🔗 **Live App:** [https://cart-hub-virid.vercel.app](https://cart-hub-virid.vercel.app)  
⚙️ **Backend API:** [https://e-commerce-backend-r8j1.onrender.com](https://e-commerce-backend-r8j1.onrender.com)

---

## Key Features

### Shopper Experience
* **Multi-Vendor Catalog & Storefronts:** Filter products by category or independent vendor store, and visit dedicated public storefront pages (`/store/:sellerId`).
* **Unified Cart & Address Management:** Persistent cart synchronization, saved shipping addresses, and instant quantity/stock validation.
* **Flexible Checkout:** Integrated **Paystack** online card/bank payment verification alongside Cash on Delivery (COD).
* **Real-Time Order Tracking:** Item-level fulfillment status tracking (`Ordered` → `Packed` → `Shipped` → `Delivered`).

### Seller Studio (`/seller/dashboard`)
* **Self-Service Store Onboarding:** Register directly as a Seller or upgrade an existing Buyer account into a storefront from the user profile.
* **Inventory Management:** Create, edit, and delete products with multi-image uploads and real-time stock tracking.
* **Vendor-Scoped Fulfillment:** View revenue KPIs and fulfill customer order items belonging specifically to your storefront.

### Admin Console (`/admin/dashboard`)
* **Platform Analytics:** Track Gross Marketplace Volume (GMV), total orders, active fulfillments, and registered vendor storefronts.
* **Store Directory & Vendor Filtering:** Inspect all registered sellers, view per-store product/sales metrics, and filter orders by vendor or fulfillment stage.

---

## Tech Stack

* **Frontend:** React 19, React Router, Redux & Redux Thunk
* **UI & Styling:** Material-UI (`@mui/material`, `@mui/icons-material`), Emotion
* **Networking & Payments:** Axios, Paystack (`react-paystack`)
* **Deployment:** Vercel

---

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Osangaw/Cart-Hub.git](https://github.com/Osangaw/Cart-Hub.git)
   cd Cart-Hub
