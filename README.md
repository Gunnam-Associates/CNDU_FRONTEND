# CNDU Fabrics - Frontend Developer & Setup Guide

This directory contains the React Single Page Application (SPA) for the **CNDU Fabrics** client portal and admin dashboard.

---

## 🛠️ Technology Stack
* **Language/Framework:** React (v18.3.1)
* **Build Tool:** Create React App (`react-scripts` v5)
* **State Management:** Redux Toolkit (`@reduxjs/toolkit` and `react-redux`)
* **UI Component Library:** Ant Design (`antd` v5)
* **Icons:** Lucide React (`lucide-react`)
* **Routing:** React Router DOM (v6.24)
* **Charts:** CanvasJS React Charts

---

## ⚙️ Environment Variables Setup

You need to create a `.env` file in the root of the `CNDU_FRONTEND` directory. Here is the blueprint of keys needed:

```ini
# Base URL for the Django REST API Backend
REACT_APP_API_URL=http://127.0.0.1:8000

# Razorpay Checkout Public Key (Live or Test key depending on environment)
RAZORPAY_PUBLIC_KEY=rzp_test_your_razorpay_key

# Google Maps API Key (Used to render locations and reviews)
REACT_APP_GOOGLE_MAPS_API_KEY=AIzaSyYourGoogleApiKeyHere
```

---

## 🚀 Setup & Execution Guide

Follow these steps to run the frontend server locally.

### 1. Install Node.js
Ensure you have **Node.js** (v16.x or newer, v18+ recommended) installed.

### 2. Install Dependencies
Run this command from the `CNDU_FRONTEND` directory to install npm packages:
```bash
npm install
```

### 3. Start Development Server
```bash
npm start
```
The app will run in development mode. Open [http://localhost:3000](http://localhost:3000) to view it in your browser. The page will reload automatically if you edit files.

### 4. Build for Production
To package the app into optimized static files for deployment, run:
```bash
npm run build
```
This outputs all minified assets to the `/build` folder, ready for Nginx/Apache or direct hosting.

---

## 📂 Core Folder Structure

Here is a map of the important directories inside `src/`:

```
src/
├── components/          # Reusable UI pages & components
│   ├── Authentication/  # Login, Signup, ProtectedRoute, and AdminProtectedRoute
│   ├── admin/           # Admin Dashboard views (Inventory, Coupons, Reports, Discounts)
│   ├── users/           # User pages (Home, Cart, Products, Checkout, Profile, Outfit Combinations)
│   ├── policies/        # Legal documents (Terms, Refund/Privacy/Cancellation policy pages)
│   └── utils/           # Shared helper functions
├── store/               # Redux Toolkit global state store
│   ├── store.js         # Configures and exports the main Redux Store
│   ├── authSlice.js     # User authentication state & JWT tokens
│   ├── cartSlice.js     # Shopping cart status and local item manipulation
│   ├── productsSlice.js # Product filtering, catalog loading, and specific detail state
│   ├── couponSlice.js   # Coupon validation and applying rules state
│   └── ...              # Other entity-specific slices (address, wishlist, payment)
├── App.js               # Main Router defining all paths and route access levels
├── App.css              # Global styles
├── index.js             # Entrypoint wrapping App in Redux Provider and React Router
└── index.css            # Custom base design tokens
```

---

## 👤 User Roles & Auth Guards (Frontend Enforcement)

The frontend uses route wrappers (guards) and Redux Toolkit state to restrict view access based on the user's role:

### 1. Store State Auth Values
* **`userRole`:** Sourced from `state.auth`. Represents the role string fetched from the login API response (`'user'` or `'admin'`).
* **`access_token`:** JWT access token used to call protected APIs.

### 2. Route Wrappers in `App.js`
* **`ProtectedRoute` (for Customers):**
  * Wraps user-specific views like `/cart`, `/wishlist`, `/orders`, and `/profile`.
  * Verifies the token against the backend endpoint `/verify-token/`.
  * Checks if `userRole === 'user'`. If not valid or if the user is an admin, it redirects them to `/login`.
* **`AdminProtectedRoute` (for Staff):**
  * Wraps admin views like `/dashboard`, `/inventory`, `/addproduct`, `/admincoupons`, and `/discounts`.
  * Checks if `userRole === 'admin'`. If the role is missing or equals `'user'`, it calls an Ant Design info message warning the user and redirects them to `/login`.

---

## 🧭 Routing Structure (`App.js`)

All application routes are defined inside [App.js](file:///c:/OfficeProjects/CNDU%20Fabrics/CNDU_FRONTEND/src/App.js) and categorized by access role:

### 1. Public Routes
Accessible by anyone (guests, users, admin):
* `/login` & `/signup` — Login and Registration.
* `/` — User homepage.
* `/fabrics` & `/sarees` & `/CNDUCollections` — Shopping catalogs.
* `/combinations` — View preset fabric and accessory combinations.
* Policies (`/terms-and-conditions`, `/privacypolicy`, `/returnpolicy`, etc.).

### 2. Protected User Routes
Requires a valid user JWT token (wrapped in `ProtectedRoute` component):
* `/cart` & `/wishlist` — Cart and Wishlist checkout operations.
* `/profile` — Update address book and user profile.
* `/payment` — Connects to Razorpay / PhonePe window.
* `/phonepe/status/:marchant_trx_id` — Post-callback webhook receiver view.
* `/orders` & `/orders/:id` — View ordered history, download invoices, track statuses.

### 3. Protected Admin Routes
Requires a admin-role JWT token (wrapped in `AdminProtectedRoute` component):
* `/dashboard` — Main dashboard showing visitor charts, recent sales, and order stats.
* `/inventory` & `/addproduct` — CRUD operations for products, fabrics, stock counts.
* `/admincoupons` & `/discounts` — Setup active coupon rules, discount values, and timers.
* `/adminorders` & `/preorders` — Operations to ship, cancel, or return items.

---

## 💾 State Management & Data Fetching (The Hybrid Approach)

This application uses a **hybrid state management model** to keep the browser responsive, reduce page transition latency, and prevent memory bloat:

### 1. Global Redux Toolkit Store (`src/store/`)
Used to manage state that is shared globally across multiple independent pages:
* **Authentication (`authSlice.js`):** JWT token and user role.
* **Shopping Cart (`cartSlice.js`):** Tracks items in cart, total value, and updates the cart badge in the header across all pages.
* **Wishlist (`wishListSlice.js`):** Keeps track of liked item IDs to display heart icons across catalog lists and the user profile page.
* **User Profile (`userInfoSlice.js`, `userAdressSlice.js`):** Shared shipping address book and contact details.

### 2. Local Component State (`useState` + axios)
Used on pages with heavy pagination, search terms, and filters (e.g., [Productpagebody.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/Productspage/Body/Productpagebody.js), [Dresses.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/Dresses/Dresses.js), and [Offerspage.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/Offerspages/Offerspage.js)):
* The product arrays are fetched directly in the component's `useEffect` via `axios.get(`${apiurl}/paginated/products/`, { params })`.
* This prevents storing massive amounts of transient catalog listings and filter configurations (like price ranges or color selections) in the global Redux store. When the user navigates away, the data is automatically garbage collected.

---

## 🚚 Checkout & Payment Gateway Flow

The frontend checkout and payment processing follow these lifecycles:

### 1. Razorpay Integration (Legacy/Deprecated)
* **Status:** Previously used but now deprecated.
* The legacy checkout component loaded the Razorpay Web Checkout SDK and processed client payments inside a modal overlay frame.
* The frontend triggered `POST /payment_success/` API call to the backend to log transaction IDs.

### 2. PhonePe Integration
* **Checkout Initialization:** The checkout component posts data (amount, contact details, cart items) to `/phonepe/create_order/`.
* **Redirecting:** The backend responds with a Base64-encoded checkout URL, and the frontend redirects the user's browser directly to the official PhonePe payment portal.
* **Redirect Callback:** On payment completion (success or failure), PhonePe redirects the customer back to the frontend status page:
  `http://localhost:3000/phonepe/status/:marchant_trx_id` (rendered by [PhonepeStatus.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/PHONEPE/PhonepeStatus.js)).
* **Verification:** The `PhonepeStatus` component fetches the payment's real-time result from the backend status checking API (`POST /phonepe/status/`) and displays the success/failure screen to the client.

### 3. Logistics Sync (Shift)

> [!WARNING]
> **Current Status: Stopped / Deprecated.**
> The Shift shipping aggregator integration is currently inactive. The client is planning to transition to another logistics shipping provider in the future. The integration details below serve as a reference for the shipping pipelines.

* **Shipping Trigger UI:** Admins manage orders from the Admin control panel ([OrdersAdmin.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/admin/OrdersAdmin.js)). Clicking an order ID redirects to the detail page ([AdminOrder.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/admin/AdminDashboard/AdminOrder/AdminOrder.js)).
* **Frontend API Flow:** In `AdminOrder.js`, clicking the **"Ship Now"** button sets `shipNowLoading(true)` and sends a `GET` request to `${apiurl}/orders/prebook/${id}` with standard auth headers.
* **State Update:** On success, the UI displays a success message, stops loading, and dispatches `fetchOrderById` to reload the order record. The backend API handles marking the order as shipped in the database and pushes shipment coordinates to the shipping aggregator.


---

## 📅 Pre-booking Module (Frontend Implementation)

The frontend coordinates with the backend to handle purchases when items are out of stock but pre-order eligible:

### 1. Catalog & Details Views
* When rendering items in the detail views ([SpecificProductpage.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/Specificproductpage/SpecificProductpage.js) and [FabricSpecificPage.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/FabricSpecific/FabricSpecificPage.js)), the component checks if `product_color.stock_quantity <= 0`.
* If stock is 0, but `product_color.pre_book_eligible === true`, the action button dynamically changes from **"Add to Cart"** to **"Pre-book Now"**.
* The UI displays badges/labels to denote that this is a pre-order item, and informs the user that there may be a delayed shipping window.

### 2. Admin Panel Management
* **Pre-booking Orders View:** Accessible at `/preorders` (rendered by [PrebookingOrders.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/admin/PrebookingOrders.js)).
* This page requests orders specifically using the query parameter `p_type=1`:
  ```javascript
  let url = `${apiurl}/orders/?page=${currentPage}&p_type=1`;
  ```
  This returns only the split prebooking orders, allowing administrators to track and fulfill them separate from standard stock shipments.
* Standard orders are queried on the standard orders page using `p_type=0` (or defaults to 0).

---

## 🛒 Critical Cart Inventory Scenarios (Frontend Validation)

Inside [Cart.js](file:///c:/OfficeProjects/CNDU Fabrics/CNDU_FRONTEND/src/components/users/Cart/Cart.js), the checkout initialization implements a **strict multi-layered inventory check** to handle regular and pre-booking stocks across different user cart scenarios. Developers modifying this view must preserve these checks:

### 1. The Validation Flow
When clicking **"Proceed to Checkout"**, the cart evaluates three warning arrays:
* **`outofStockArray` (Highest Priority):** Completely blocks checkout. Displays the `noStockModel` warning. The customer must remove these items to proceed.
* **`reduceStockArray` (Medium Priority):** Blocks checkout. Displays the `reduceStockModel` warning. Prompts the user to click a button that automatically lowers their requested quantity to match the available stock.
* **`prebookingarray` (Low Priority):** Does not block checkout. Displays the `prebookingModel` modal, informing the user that their order contains pre-booking items that require delayed shipping. The customer must click "Acknowledge" to proceed to payment.

---

### 2. Scenario Mapping
Here is how items are sorted into validation arrays based on stock:

| Scenario | Conditions | Destination Array | Action Required |
| :--- | :--- | :--- | :--- |
| **Regular Stock Sufficient** | `stock_quantity >= quantityNeeded` | None (Proceeds normally) | None |
| **Regular Stock Empty & Pre-order Disabled** | `stock_quantity <= 0` AND `pre_book_eligible == false` | `outofStockArray` | Must remove item |
| **Regular Stock Empty & Pre-order Limit Exhausted** | `stock_quantity <= 0` AND `pre_book_eligible == true` AND `pre_book_quantity <= 0` | `outofStockArray` | Must remove item |
| **Regular Stock Empty but Pre-order Available** | `stock_quantity <= 0` AND `pre_book_eligible == true` AND `pre_book_quantity >= quantityNeeded` | `prebookingarray` | Triggers pre-order warning modal |
| **Regular Stock Empty & Pre-order Limit Exceeded** | `stock_quantity <= 0` AND `pre_book_eligible == true` AND `pre_book_quantity < quantityNeeded` | `reduceStockArray` | Auto-reduce quantity to pre-book limit |
| **Partial Regular Stock & Pre-order Disabled** | `0 < stock_quantity < quantityNeeded` AND `pre_book_eligible == false` | `reduceStockArray` | Auto-reduce quantity to match regular stock |
| **Partial Regular Stock but Pre-order Available** | `0 < stock_quantity < quantityNeeded` AND `pre_book_eligible == true` AND `pre_book_quantity >= quantityNeeded` | `prebookingarray` | Entire item shifted to pre-booking warning |
| **Partial Regular Stock & Pre-order Limit Exceeded** | `0 < stock_quantity < quantityNeeded` AND `pre_book_eligible == true` AND `pre_book_quantity < quantityNeeded` | `reduceStockArray` | Auto-reduce quantity to maximum limit |




